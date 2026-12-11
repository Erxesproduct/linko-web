import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";

const ROOT = process.cwd();
const PORT = 3096;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const CDP_PORT = 9336;

async function waitForHttp(url, timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return true;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`Timeout waiting for ${url}`);
}

class CdpClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.ready = new Promise((resolve, reject) => {
      this.ws.addEventListener("open", resolve);
      this.ws.addEventListener("error", reject);
    });
    this.ws.addEventListener("message", (evt) => {
      const msg = JSON.parse(String(evt.data));
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      }
    });
  }
  async send(method, params = {}) {
    await this.ready;
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async eval(expression) {
    const res = await this.send("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (res.exceptionDetails) throw new Error(`JS error: ${res.exceptionDetails.text}`);
    return res.result?.value;
  }
  close() {
    this.ws.close();
  }
}

async function waitForCondition(cdp, expr, label, timeoutMs = 10000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const val = await cdp.eval(expr);
    if (val) return val;
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`Condition timeout: ${label}`);
}

async function main() {
  // 1. Verify all catalog images are local WebP and exist on disk
  const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, "src", "data", "catalog.json"), "utf-8"));
  let missingAssets = 0;
  for (const prod of catalog.products) {
    for (const img of [prod.thumbnail, ...prod.images]) {
      if (img && img.startsWith("/images/")) {
        const p = path.join(ROOT, "public", img.replace(/^\//, ""));
        if (!fs.existsSync(p)) missingAssets++;
      }
    }
  }
  if (!fs.existsSync(path.join(ROOT, "public", "images", "hero-linko.webp"))) {
    missingAssets++;
  }
  if (missingAssets > 0) throw new Error(`Missing ${missingAssets} local WebP image files!`);
  console.log(`✓ Verified all ${catalog.products.length} products & hero local WebP images exist on disk.`);

  // 2. Start Next.js production server
  const server = spawn(
    process.execPath,
    [path.join(ROOT, "node_modules", "next", "dist", "bin", "next"), "start", "-p", String(PORT)],
    { cwd: ROOT, stdio: ["ignore", "pipe", "pipe"] }
  );

  const userDataDir = path.join(ROOT, ".next", "tmp-e2e-chrome");
  fs.mkdirSync(userDataDir, { recursive: true });
  let chrome = null;
  let cdp = null;

  try {
    await waitForHttp(BASE_URL);
    console.log(`✓ Production server ready at ${BASE_URL}`);

    // 3. Verify core SSR routes return HTTP 200
    const routes = [
      "/",
      "/products",
      "/products/871918",
      "/brands",
      "/cart",
      "/checkout",
      "/orders",
      "/delivery",
      "/journal",
      "/wishlist",
    ];
    for (const r of routes) {
      const res = await fetch(`${BASE_URL}${r}`);
      if (res.status !== 200) throw new Error(`Route ${r} returned HTTP ${res.status}`);
    }
    console.log(`✓ Verified all ${routes.length} storefront routes return HTTP 200.`);

    // 4. Launch Headless Chrome
    chrome = spawn(
      CHROME_PATH,
      [
        "--headless=new",
        `--remote-debugging-port=${CDP_PORT}`,
        `--user-data-dir=${userDataDir}`,
        "--no-first-run",
        "--disable-gpu",
        "--window-size=1280,900",
        "about:blank",
      ],
      { stdio: "ignore" }
    );

    await waitForHttp(`http://127.0.0.1:${CDP_PORT}/json/version`);
    const targets = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`)).json();
    const pageTarget = targets.find((t) => t.type === "page");
    if (!pageTarget) throw new Error("No Chrome page target found");

    cdp = new CdpClient(pageTarget.webSocketDebuggerUrl);
    await cdp.send("Page.enable");
    await cdp.send("Runtime.enable");

    // Mobile 375px overflow & broken image check
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width: 375,
      height: 812,
      deviceScaleFactor: 2,
      mobile: true,
    });
    await cdp.send("Page.navigate", { url: `${BASE_URL}/` });
    await waitForCondition(
      cdp,
      "Boolean(document.readyState === 'complete' && document.querySelector('h1'))",
      "homepage mobile load"
    );
    await new Promise((r) => setTimeout(r, 600));
    const mobileCheck = await cdp.eval(`({
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      brokenImages: Array.from(document.images).filter(i => i.complete && i.naturalWidth === 0).map(i => i.src),
      h1: document.querySelector('h1')?.textContent?.trim()
    })`);
    console.log("✓ Mobile 375px check:", JSON.stringify(mobileCheck));
    if (mobileCheck.overflow > 2) {
      throw new Error(`Mobile 375px horizontal overflow detected: ${mobileCheck.overflow}px`);
    }
    if (mobileCheck.brokenImages.length > 0) {
      throw new Error(`Broken images on homepage: ${mobileCheck.brokenImages.join(", ")}`);
    }

    // Mobile 360px & 375px per-card clipping check on /products (including 6,099,000₮ iPhone cards)
    for (const mw of [360, 375]) {
      await cdp.send("Emulation.setDeviceMetricsOverride", {
        width: mw,
        height: 812,
        deviceScaleFactor: 2,
        mobile: true,
      });
      await cdp.send("Page.navigate", { url: `${BASE_URL}/products` });
      await waitForCondition(
        cdp,
        "Boolean(document.readyState === 'complete' && document.querySelectorAll('.ln-product-card').length > 0)",
        `mobile ${mw}px catalog load`
      );
      const clipAudit = await cdp.eval(`(() => {
        const clipped = [];
        document.querySelectorAll('.ln-product-card').forEach((card) => {
          const cr = card.getBoundingClientRect();
          if (cr.width === 0) return;
          card.querySelectorAll('button, .ln-card-price, a').forEach((el) => {
            const er = el.getBoundingClientRect();
            if (er.width > 0 && (er.right > cr.right + 1 || er.left < cr.left - 1)) {
              clipped.push({
                text: (el.textContent || '').trim().slice(0, 30),
                elRight: Math.round(er.right),
                cardRight: Math.round(cr.right),
              });
            }
          });
        });
        return {
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          clippedCount: clipped.length,
          sample: clipped.slice(0, 3),
        };
      })()`);
      if (clipAudit.overflow > 2 || clipAudit.clippedCount > 0) {
        throw new Error(`Mobile ${mw}px /products clipping/overflow failure: ${JSON.stringify(clipAudit)}`);
      }
    }
    console.log("✓ Mobile 360px & 375px /products card-clipping check PASSED (0 clipped buttons, 0px overflow).");

    // Desktop 1240px Header spacing + Menu-to-Menu Switching check
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width: 1240,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await cdp.send("Page.navigate", { url: `${BASE_URL}/products?brand=MOMAX` });
    await waitForCondition(
      cdp,
      "Boolean(document.readyState === 'complete' && document.body.innerText.includes('Нийт 111 бүтээгдэхүүн'))",
      "MOMAX catalog load"
    );

    const headerGeom = await cdp.eval(`(() => {
      const brand = document.querySelector('.ln-brand')?.getBoundingClientRect();
      const navItems = Array.from(document.querySelectorAll('header nav a, header nav button')).map(el => el.getBoundingClientRect());
      const firstNav = navItems[0];
      const lastNav = navItems[navItems.length - 1];
      const actions = document.querySelector('.ln-nav-actions')?.getBoundingClientRect();
      return {
        brandToNavGap: firstNav && brand ? Math.round(firstNav.left - brand.right) : -999,
        navToActionsGap: actions && lastNav ? Math.round(actions.left - lastNav.right) : -999,
      };
    })()`);
    console.log("✓ Header 1240px spacing check:", JSON.stringify(headerGeom));
    if (headerGeom.brandToNavGap < 8 || headerGeom.navToActionsGap < 8) {
      throw new Error(`Header overlap at 1240px: ${JSON.stringify(headerGeom)}`);
    }

    // Switch menu MOMAX -> ESR -> ХЯМДРАЛ
    await cdp.eval(`(() => {
      const link = Array.from(document.querySelectorAll('header nav a')).find(a => a.textContent?.trim() === 'ESR');
      if (!link) throw new Error('ESR nav link not found');
      link.click();
    })()`);
    await waitForCondition(
      cdp,
      "Boolean(window.location.search.includes('brand=ESR') && document.body.innerText.includes('Нийт 46 бүтээгдэхүүн'))",
      "switch MOMAX -> ESR"
    );

    await cdp.eval(`(() => {
      const link = Array.from(document.querySelectorAll('header nav a')).find(a => a.textContent?.trim() === 'ХЯМДРАЛ');
      if (!link) throw new Error('Sale nav link not found');
      link.click();
    })()`);
    await waitForCondition(
      cdp,
      "Boolean(window.location.search.includes('sale=1') && document.body.innerText.includes('Нийт 36 бүтээгдэхүүн'))",
      "switch ESR -> Sale"
    );
    console.log("✓ Header menu-to-menu switching verified (MOMAX 111 -> ESR 46 -> ХЯМДРАЛ 36).");

    // E2E Test Order Flow: PDP (#871918, 199,000₮) -> Cart -> Checkout (UB Central 8,000₮) -> Receipt (207,000₮)
    await cdp.send("Page.navigate", { url: `${BASE_URL}/products/871918` });
    await waitForCondition(
      cdp,
      "Boolean(document.readyState === 'complete' && document.body.innerText.includes('1-Power S.Pass'))",
      "PDP load"
    );
    await cdp.eval(`(() => {
      const addBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent?.includes('Сагсанд нэмэх'));
      if (!addBtn) throw new Error('Add to cart button not found');
      addBtn.click();
    })()`);
    await waitForCondition(
      cdp,
      "Boolean(document.body.innerText.includes('Миний сагс (1)'))",
      "cart drawer open"
    );
    console.log("✓ Added MOMAX 1-Power S.Pass 5000mAh Qi2 (#871918) to cart.");

    await cdp.send("Page.navigate", { url: `${BASE_URL}/checkout` });
    await waitForCondition(
      cdp,
      "Boolean(document.readyState === 'complete' && document.getElementById('ln-name'))",
      "checkout load"
    );
    await cdp.eval(`(() => {
      const setVal = (id, value) => {
        const el = document.getElementById(id);
        const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
        const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
        setter.call(el, value);
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      };
      setVal('ln-name', 'Б.Тест Захиалагч');
      setVal('ln-phone', '89001122');
      setVal('ln-email', 'test@linko.mn');
      setVal('ln-address', 'Сүхбаатар дүүрэг, 1-р хороо, 15-р байр 201 тоот');
      setVal('ln-notes', 'E2E checkout verification');
    })()`);
    await new Promise((r) => setTimeout(r, 250));
    await cdp.eval(`(() => {
      const btn = document.querySelector('button[type="submit"]');
      if (!btn) throw new Error('Submit button not found');
      btn.click();
    })()`);

    const prod871918 = catalog.products.find((p) => p.id === 871918);
    const expectedTotalStr = `${(prod871918.price + 8000).toLocaleString("en-US")}₮`;

    await waitForCondition(
      cdp,
      `Boolean(window.location.pathname === '/orders' && window.location.search.includes('new=LN-') && document.body.innerText.includes('${expectedTotalStr}'))`,
      "order receipt verification"
    );
    const receipt = await cdp.eval(`({
      url: window.location.href,
      hasHeading: document.body.innerText.includes('Захиалга бүртгэгдлээ'),
      hasProduct: document.body.innerText.includes('1-Power S.Pass'),
      hasDelivery8000: document.body.innerText.includes('8,000₮'),
      hasExpectedTotal: document.body.innerText.includes('${expectedTotalStr}'),
      expectedTotal: '${expectedTotalStr}',
    })`);
    console.log("✓ End-to-End Test Order Receipt Verified:", JSON.stringify(receipt));
    if (!receipt.hasHeading || !receipt.hasExpectedTotal) {
      throw new Error("Order receipt check incomplete!");
    }

    console.log("\nALL LINKO E2E CHECKS PASSED SUCCESSFULLY!");
  } finally {
    if (cdp) cdp.close();
    if (chrome) chrome.kill();
    server.kill();
    try {
      fs.rmSync(userDataDir, { recursive: true, force: true });
    } catch {
      // ignore Windows Chrome lock release timing
    }
  }
}

main().catch((err) => {
  console.error("E2E FAILED:", err);
  process.exit(1);
});
