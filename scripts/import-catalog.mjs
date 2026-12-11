import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import sharp from "sharp";

const SHOP_URL = "https://linko.mn";
const API_BASE = "https://api.zochil.io/v3";
const SHOP_ID = 29195;
const HERO_SOURCE_PATH =
  "C:\\Users\\PC\\.t3\\userdata\\attachments\\9f493156-2215-4519-bce8-4d2b314ed1e2-134a4653-d7f8-4336-8280-2d1be06eeb5b.png";

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, "src", "data");
const IMG_DIR = path.join(ROOT, "public", "images");
const PROD_IMG_DIR = path.join(IMG_DIR, "products");
const BRAND_IMG_DIR = path.join(IMG_DIR, "brands");
const CAT_IMG_DIR = path.join(IMG_DIR, "categories");
const MEDIA_IMG_DIR = path.join(IMG_DIR, "media");

for (const dir of [DATA_DIR, IMG_DIR, PROD_IMG_DIR, BRAND_IMG_DIR, CAT_IMG_DIR, MEDIA_IMG_DIR]) {
  fs.mkdirSync(dir, { recursive: true });
}

function cleanText(value) {
  if (!value || typeof value !== "string") return "";
  return value.replace(/\r\n/g, "\n").replace(/\u00a0/g, " ").replace(/\u2028/g, "\n").trim();
}

function stripHtml(html) {
  if (!html || typeof html !== "string") return "";
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|li|h1|h2|h3|h4|div|tr)>/gi, "\n")
    .replace(/<li[^>]*>/gi, "• ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

function extractBulletSpecs(html) {
  if (!html || typeof html !== "string") return [];
  const specs = [];
  const liRegex = /<li[^>]*>([\s\S]*?)<\/li>/gi;
  let m;
  while ((m = liRegex.exec(html)) !== null) {
    const raw = stripHtml(m[1]).replace(/^•\s*/, "").trim();
    if (!raw) continue;
    const colonIdx = raw.indexOf(":");
    if (colonIdx > 1 && colonIdx < 58) {
      specs.push({
        label: raw.slice(0, colonIdx).trim(),
        value: raw.slice(colonIdx + 1).trim(),
      });
    } else {
      specs.push({ label: "Онцлог", value: raw });
    }
  }
  return specs.slice(0, 12);
}

function parseRscMap(html) {
  const chunks = [];
  const re = /self\.__next_f\.push\(\[1,"([\s\S]*?)"\]\)/g;
  let m;
  while ((m = re.exec(html)) !== null) {
    try {
      chunks.push(JSON.parse(`"${m[1]}"`));
    } catch {
      // ignore malformed chunk
    }
  }
  const combined = chunks.join("");
  const map = new Map();
  let i = 0;
  while (i < combined.length) {
    const colon = combined.indexOf(":", i);
    if (colon === -1) break;
    const id = combined.slice(i, colon);
    const next = colon + 1;
    if (combined[next] === "T") {
      const comma = combined.indexOf(",", next);
      if (comma === -1) break;
      const byteLen = parseInt(combined.slice(next + 1, comma), 16);
      const restBuf = Buffer.from(combined.slice(comma + 1), "utf-8");
      const textVal = restBuf.subarray(0, byteLen).toString("utf-8");
      map.set(id, textVal);
      i = comma + 1 + textVal.length;
      if (combined[i] === "\n") i++;
    } else {
      const nl = combined.indexOf("\n", next);
      const end = nl === -1 ? combined.length : nl;
      const payload = combined.slice(next, end);
      if (payload.startsWith("{") || payload.startsWith("[")) {
        try {
          map.set(id, JSON.parse(payload));
        } catch {
          map.set(id, payload);
        }
      } else {
        map.set(id, payload);
      }
      i = end + 1;
    }
  }
  return map;
}

function resolveRef(val, rscMap) {
  if (typeof val === "string" && /^\$[0-9a-f]+$/i.test(val)) {
    const key = val.slice(1);
    if (rscMap.has(key)) return rscMap.get(key);
  }
  return val;
}

function findDeep(obj, predicate, results = []) {
  if (!obj || typeof obj !== "object") return results;
  if (predicate(obj)) results.push(obj);
  if (Array.isArray(obj)) {
    for (const item of obj) findDeep(item, predicate, results);
  } else {
    for (const val of Object.values(obj)) findDeep(val, predicate, results);
  }
  return results;
}

async function fetchHtml(url) {
  const res = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      Accept: "text/html,application/xhtml+xml",
    },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return await res.text();
}

async function fetchJson(url) {
  const res = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      Accept: "application/json",
    },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return await res.json();
}

function parseJsonSafe(str, fallback = []) {
  if (!str) return fallback;
  if (typeof str !== "string") return str;
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

function hashUrl(url) {
  return crypto.createHash("sha1").update(url).digest("hex").slice(0, 14);
}

const convertedUrlMap = new Map();

async function downloadToWebp(url, destDir, publicPrefix, maxDim = 860, quality = 80) {
  if (!url || typeof url !== "string" || !url.startsWith("http")) return null;
  const key = `${publicPrefix}:${url}:${maxDim}`;
  if (convertedUrlMap.has(key)) return convertedUrlMap.get(key);

  const fileName = `${hashUrl(url)}.webp`;
  const absPath = path.join(destDir, fileName);
  const publicPath = `${publicPrefix}/${fileName}`;

  if (fs.existsSync(absPath) && fs.statSync(absPath).size > 200) {
    convertedUrlMap.set(key, publicPath);
    return publicPath;
  }

  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0",
        Accept: "image/*,*/*;q=0.8",
      },
    });
    if (!res.ok) return url;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 100) return url;
    await sharp(buf)
      .rotate()
      .resize(maxDim, maxDim, { fit: "inside", withoutEnlargement: true })
      .webp({ quality, effort: 4 })
      .toFile(absPath);
    convertedUrlMap.set(key, publicPath);
    return publicPath;
  } catch {
    return url;
  }
}

async function runPool(items, concurrency, worker) {
  const results = new Array(items.length);
  let cursor = 0;
  async function next() {
    while (cursor < items.length) {
      const idx = cursor++;
      results[idx] = await worker(items[idx], idx);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, () => next()));
  return results;
}

function extractImages(raw) {
  const urls = [];
  const parsed = parseJsonSafe(raw.images, []);
  if (Array.isArray(parsed)) {
    for (const entry of parsed) {
      if (typeof entry === "string" && entry.startsWith("http")) urls.push(entry);
      else if (entry?.url && typeof entry.url === "string" && entry.url.startsWith("http")) {
        urls.push(entry.url);
      }
    }
  }
  if (raw.thumbnail && typeof raw.thumbnail === "string" && raw.thumbnail.startsWith("http") && !urls.includes(raw.thumbnail)) {
    urls.unshift(raw.thumbnail);
  }
  if (raw.image && typeof raw.image === "string" && raw.image.startsWith("http") && !urls.includes(raw.image)) {
    urls.unshift(raw.image);
  }
  return Array.from(new Set(urls));
}

// Extract verified compatibility tags ONLY from official category IDs + product title (never fabricated)
const COMPATIBILITY_BY_CATEGORY = {
  348432: { family: "iPhone", model: "iPhone 18 Pro Max" },
  348433: { family: "iPhone", model: "iPhone 18 Pro" },
  259342: { family: "iPhone", model: "iPhone 17 Pro Max" },
  259341: { family: "iPhone", model: "iPhone 17 Pro" },
  259331: { family: "iPhone", model: "iPhone 17 Air" },
  259344: { family: "iPhone", model: "iPhone 17" },
  248043: { family: "iPhone", model: "iPhone 16 Pro Max" },
  248042: { family: "iPhone", model: "iPhone 16 Pro" },
  248041: { family: "iPhone", model: "iPhone 16" },
  247938: { family: "iPhone", model: "iPhone 15 Pro Max" },
  247937: { family: "iPhone", model: "iPhone 15 Pro" },
  248045: { family: "iPhone", model: "iPhone 15 Plus" },
  247763: { family: "iPhone", model: "iPhone 15" },
  277180: { family: "iPhone", model: "iPhone" },
  247943: { family: "iPhone", model: "iPhone" },
  247767: { family: "iPhone", model: "iPhone" },
  269132: { family: "iPad", model: "iPad mini" },
  269131: { family: "iPad", model: 'iPad Pro 13"' },
  269130: { family: "iPad", model: 'iPad Pro 11"' },
  269129: { family: "iPad", model: 'iPad Air 13"' },
  269128: { family: "iPad", model: 'iPad Air 11"' },
  276469: { family: "iPad", model: "iPad" },
  276479: { family: "iPad", model: "iPad" },
  277181: { family: "iPad", model: "iPad" },
  259175: { family: "iPad", model: "iPad" },
  275364: { family: "AirPods", model: "AirPods" },
  277183: { family: "AirPods", model: "AirPods" },
  277184: { family: "Apple Watch", model: "Apple Watch" },
  277182: { family: "Mac", model: "Mac" },
};

function detectCompatibility(catIds, name) {
  const families = new Set();
  const models = new Set();

  for (const cid of catIds) {
    const info = COMPATIBILITY_BY_CATEGORY[cid];
    if (info) {
      families.add(info.family);
      if (info.model !== info.family) models.add(info.model);
    }
  }

  // Also capture explicit device model mentions written right in the official product title
  const patterns = [
    { re: /iPhone\s*18\s*Pro\s*Max/i, family: "iPhone", model: "iPhone 18 Pro Max" },
    { re: /iPhone\s*18\s*Pro(?!\s*Max)/i, family: "iPhone", model: "iPhone 18 Pro" },
    { re: /iPhone\s*17\s*Pro\s*Max/i, family: "iPhone", model: "iPhone 17 Pro Max" },
    { re: /iPhone\s*17\s*Pro(?!\s*Max)/i, family: "iPhone", model: "iPhone 17 Pro" },
    { re: /iPhone\s*17\s*Air/i, family: "iPhone", model: "iPhone 17 Air" },
    { re: /iPhone\s*17(?![\s]*(?:Pro|Air))/i, family: "iPhone", model: "iPhone 17" },
    { re: /iPhone\s*16\s*Pro\s*Max/i, family: "iPhone", model: "iPhone 16 Pro Max" },
    { re: /iPhone\s*16\s*Pro(?!\s*Max)/i, family: "iPhone", model: "iPhone 16 Pro" },
    { re: /iPhone\s*16(?![\s]*Pro)/i, family: "iPhone", model: "iPhone 16" },
    { re: /iPhone\s*15\s*Pro\s*Max/i, family: "iPhone", model: "iPhone 15 Pro Max" },
    { re: /iPhone\s*15\s*Pro(?!\s*Max)/i, family: "iPhone", model: "iPhone 15 Pro" },
    { re: /iPhone\s*15\s*Plus/i, family: "iPhone", model: "iPhone 15 Plus" },
    { re: /iPhone\s*15(?![\s]*(?:Pro|Plus))/i, family: "iPhone", model: "iPhone 15" },
    { re: /iPad\s*Pro\s*13/i, family: "iPad", model: 'iPad Pro 13"' },
    { re: /iPad\s*Pro\s*11/i, family: "iPad", model: 'iPad Pro 11"' },
    { re: /iPad\s*Air\s*13/i, family: "iPad", model: 'iPad Air 13"' },
    { re: /iPad\s*Air\s*11/i, family: "iPad", model: 'iPad Air 11"' },
    { re: /iPad\s*mini/i, family: "iPad", model: "iPad mini" },
    { re: /AirPods\s*Pro\s*2/i, family: "AirPods", model: "AirPods Pro 2" },
    { re: /AirPods\s*Pro(?!\s*2)/i, family: "AirPods", model: "AirPods Pro" },
    { re: /AirPods\s*4/i, family: "AirPods", model: "AirPods 4" },
    { re: /AirPods/i, family: "AirPods", model: "AirPods" },
    { re: /Apple\s*Watch/i, family: "Apple Watch", model: "Apple Watch" },
    { re: /MacBook|Mac\s*mini|iMac/i, family: "Mac", model: "Mac" },
  ];

  for (const pat of patterns) {
    if (pat.re.test(name)) {
      families.add(pat.family);
      models.add(pat.model);
    }
  }

  return {
    deviceFamilies: Array.from(families),
    compatibleModels: Array.from(models),
  };
}

async function main() {
  console.log("1. Converting official LINKO Hero Showcase image to WebP...");
  if (fs.existsSync(HERO_SOURCE_PATH)) {
    await sharp(HERO_SOURCE_PATH)
      .rotate()
      .resize(1920, 1280, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 86, effort: 5 })
      .toFile(path.join(IMG_DIR, "hero-linko.webp"));
    console.log("   Saved public/images/hero-linko.webp");
  } else {
    console.warn("   WARNING: Hero source not found at", HERO_SOURCE_PATH);
  }

  console.log("2. Fetching page 1 of linko.mn/products...");
  const page1Html = await fetchHtml(`${SHOP_URL}/products?page=1`);
  const map1 = parseRscMap(page1Html);
  const objs1 = Array.from(map1.values());

  const prodContainer1 = findDeep(
    objs1,
    (o) => !Array.isArray(o) && Array.isArray(o.products) && o.products.length > 0 && o.totalPages !== undefined
  )[0];
  const totalPages = Number(prodContainer1?.totalPages || 5);

  const catContainer = findDeep(
    objs1,
    (o) => !Array.isArray(o) && Array.isArray(o.categories) && o.categories.length > 0
  )[0];
  const categoriesRaw = catContainer?.categories || [];

  // Resolve brands from brandsPromise ref (e.g. "$@16") or array with shop_id + product_count
  let brandsRaw = [];
  if (typeof prodContainer1?.brandsPromise === "string" && prodContainer1.brandsPromise.startsWith("$@")) {
    const bKey = prodContainer1.brandsPromise.slice(2);
    const resolved = map1.get(bKey);
    if (Array.isArray(resolved)) brandsRaw = resolved;
  }
  if (brandsRaw.length === 0) {
    const bArr = findDeep(
      objs1,
      (o) => Array.isArray(o) && o.length > 0 && o[0]?.shop_id === SHOP_ID && typeof o[0]?.product_count === "number"
    )[0];
    if (bArr) brandsRaw = bArr;
  }

  const shopContainer = findDeep(objs1, (o) => !Array.isArray(o) && o.shop && o.shop.id === SHOP_ID)[0];
  const shop = shopContainer?.shop || {};

  const productMap = new Map();
  for (const p of prodContainer1?.products || []) {
    if (p?.id) productMap.set(Number(p.id), p);
  }

  console.log(`   page1=${productMap.size}, totalPages=${totalPages}, categories=${categoriesRaw.length}, brands=${brandsRaw.length}`);

  console.log(`3. Fetching remaining product pages (2..${totalPages})...`);
  const pageNums = [];
  for (let p = 2; p <= totalPages; p++) pageNums.push(p);

  await runPool(pageNums, 4, async (page) => {
    const html = await fetchHtml(`${SHOP_URL}/products?page=${page}`);
    const mp = parseRscMap(html);
    const cont = findDeep(
      Array.from(mp.values()),
      (o) => !Array.isArray(o) && Array.isArray(o.products) && o.products.length > 0 && o.totalPages !== undefined
    )[0];
    for (const item of cont?.products || []) {
      if (item?.id) productMap.set(Number(item.id), item);
    }
  });

  console.log(`   Collected ${productMap.size} unique products.`);

  console.log("4. Fetching individual product detail pages (specs, variants, stock, compatibility)...");
  const rawList = Array.from(productMap.values());
  const detailMap = new Map();
  let detailDone = 0;

  await runPool(rawList, 8, async (item) => {
    const catId = item.category_id || (Array.isArray(item.category_ids) && item.category_ids[0]) || 247768;
    try {
      const html = await fetchHtml(`${SHOP_URL}/products/${catId}/${item.id}`);
      const mp = parseRscMap(html);
      const found = findDeep(
        Array.from(mp.values()),
        (o) => !Array.isArray(o) && o.product && Number(o.product.id) === Number(item.id)
      )[0];
      if (found?.product) {
        const prod = { ...found.product };
        prod.description = resolveRef(prod.description, mp);
        prod.short_description = resolveRef(prod.short_description, mp);
        prod.images = resolveRef(prod.images, mp);
        detailMap.set(Number(item.id), prod);
      }
    } catch {
      // keep list data if detail fails
    }
    detailDone++;
    if (detailDone % 40 === 0 || detailDone === rawList.length) {
      console.log(`   Fetched detail pages: ${detailDone}/${rawList.length}`);
    }
  });

  console.log("5. Fetching product videos, articles, banners, and homepage bestsellers...");
  const [videosRes, postsRes, bannersRes, homeHtml] = await Promise.all([
    fetchJson(`${API_BASE}/storefront/product-videos/list/?shop_id=${SHOP_ID}`).catch(() => ({ data: [] })),
    fetchJson(`${API_BASE}/storefront/posts/${SHOP_ID}`).catch(() => ({ data: [] })),
    fetchJson(`${API_BASE}/storefront/banners/${SHOP_ID}`).catch(() => ({ data: [] })),
    fetchHtml(`${SHOP_URL}/`).catch(() => ""),
  ]);

  // Extract featured / bestseller IDs from homepage if present
  const bestsellerIds = [];
  if (homeHtml) {
    const hMap = parseRscMap(homeHtml);
    const bFound = findDeep(
      Array.from(hMap.values()),
      (o) => !Array.isArray(o) && Array.isArray(o.bestsellerIds) && o.bestsellerIds.length > 0
    )[0];
    if (bFound) {
      for (const id of bFound.bestsellerIds) bestsellerIds.push(Number(id));
    }
  }

  const childToParent = new Map();
  for (const cat of categoriesRaw) {
    for (const ch of cat.children || []) {
      childToParent.set(Number(ch.id), Number(cat.id));
    }
  }

  const brandById = new Map();
  for (const b of brandsRaw) {
    brandById.set(Number(b.id), cleanText(b.name));
  }

  const rawProducts = rawList.sort((a, b) => Number(b.id) - Number(a.id));

  const products = rawProducts.map((listItem) => {
    const id = Number(listItem.id);
    const detail = detailMap.get(id) || {};
    const p = { ...listItem, ...detail };

    const price = Math.round(Number(p.price || 0));
    const salePriceRaw =
      p.sale_price !== null && p.sale_price !== undefined && Number(p.sale_price) > 0
        ? Math.round(Number(p.sale_price))
        : p.sale_campaign_price !== null &&
            p.sale_campaign_price !== undefined &&
            Number(p.sale_campaign_price) > 0
          ? Math.round(Number(p.sale_campaign_price))
          : null;
    const hasSale = salePriceRaw !== null && salePriceRaw > 0 && price > 0 && salePriceRaw < price;
    const effectivePrice = hasSale ? salePriceRaw : price;
    const compareAtPrice = hasSale ? price : null;

    const rawImgs = extractImages(p);

    const catIds = new Set();
    if (p.category_id) catIds.add(Number(p.category_id));
    if (Array.isArray(p.category_ids)) {
      for (const cid of p.category_ids) catIds.add(Number(cid));
    }
    if (Array.isArray(p.categories)) {
      for (const c of p.categories) {
        if (typeof c === "number") catIds.add(c);
        else if (c?.id) catIds.add(Number(c.id));
      }
    }
    for (const cid of Array.from(catIds)) {
      const parentId = childToParent.get(cid);
      if (parentId) catIds.add(parentId);
    }
    const categoryIdList = Array.from(catIds);

    const brandId = p.brand_id ? Number(p.brand_id) : p.brand?.id ? Number(p.brand.id) : null;
    const brandName =
      (brandId && brandById.get(brandId)) ||
      cleanText(p.brand?.name || "") ||
      (categoryIdList.includes(277179) ? "APPLE" : "LINKO");

    // Exact per-variant stock
    const inventoryByVariant = new Map();
    let productLevelStock = null;
    if (Array.isArray(p.inventories)) {
      for (const inv of p.inventories) {
        if (inv.variant_id) {
          const prev = inventoryByVariant.get(Number(inv.variant_id)) || 0;
          inventoryByVariant.set(
            Number(inv.variant_id),
            prev + (inv.status === "disabled" ? 0 : Math.max(0, Number(inv.stock || 0)))
          );
        } else {
          productLevelStock = (productLevelStock || 0) + Math.max(0, Number(inv.stock || 0));
        }
      }
    }

    const variants = [];
    if (Array.isArray(p.variants) && p.variants.length > 0) {
      const seen = new Set();
      for (const v of p.variants) {
        if (!v) continue;
        const optVal = Array.isArray(v.options)
          ? v.options
              .map((o) => cleanText(typeof o === "string" ? o : o?.value || ""))
              .filter(Boolean)
              .join(" / ")
          : cleanText(v.name || v.title || "");
        if (!optVal || seen.has(optVal)) continue;
        seen.add(optVal);

        const vStock = inventoryByVariant.has(Number(v.id))
          ? inventoryByVariant.get(Number(v.id))
          : v.status === "disabled"
            ? 0
            : Math.max(0, Number(p.total_stock ?? p.stock ?? 0));
        const vPrice = Math.round(Number(v.sale_price || v.price || effectivePrice));

        variants.push({
          id: String(v.id),
          name: optVal,
          optionTitle:
            Array.isArray(v.options) && v.options[0]?.title
              ? cleanText(v.options[0].title)
              : "Сонголт",
          price: vPrice > 0 ? vPrice : effectivePrice,
          stock: vStock,
          inStock: v.status !== "disabled" && vStock > 0,
        });
      }
    }

    const computedStock =
      variants.length > 0
        ? variants.reduce((s, v) => s + v.stock, 0)
        : productLevelStock !== null
          ? productLevelStock
          : typeof p.total_stock === "number"
            ? p.total_stock
            : typeof p.stock === "number"
              ? p.stock
              : 0;

    const inStock =
      p.status === "disabled" || p.status === "out_of_stock"
        ? false
        : variants.length > 0
          ? variants.some((v) => v.inStock)
          : computedStock > 0;

    const rawDescHtml = typeof p.description === "string" ? p.description : "";
    const description = stripHtml(rawDescHtml || (typeof p.short_description === "string" ? p.short_description : ""));
    const specs = extractBulletSpecs(rawDescHtml);
    const { deviceFamilies, compatibleModels } = detectCompatibility(categoryIdList, cleanText(p.name));

    return {
      id,
      slug: String(p.slug || id),
      sku: cleanText(p.sku || p.code || `LK-${id}`),
      name: cleanText(p.name),
      description,
      specs,
      price: effectivePrice,
      compareAtPrice,
      discountPercent:
        hasSale && compareAtPrice ? Math.round(((compareAtPrice - effectivePrice) / compareAtPrice) * 100) : 0,
      inStock,
      stock: computedStock,
      categoryIds: categoryIdList,
      primaryCategoryId: Number(p.category_id || categoryIdList[0] || 247768),
      brandId,
      brandName,
      deviceFamilies,
      compatibleModels,
      isBestseller: bestsellerIds.includes(id),
      isFeatured: Boolean(p.featured),
      thumbnail: rawImgs[0] || "",
      images: rawImgs.slice(0, 6),
      variants,
      videoUrl: cleanText(p.product_video_url || p.video_url || "") || null,
      createdAt: p.created_at || null,
    };
  });

  console.log("6. Converting ALL product, brand, category, banner, video & article images to local WebP...");
  const productImgUrls = new Set();
  for (const prod of products) {
    if (prod.thumbnail) productImgUrls.add(prod.thumbnail);
    for (const img of prod.images.slice(0, 4)) productImgUrls.add(img);
  }
  console.log(`   Unique product images to convert: ${productImgUrls.size}`);

  let doneCount = 0;
  await runPool(Array.from(productImgUrls), 12, async (url) => {
    await downloadToWebp(url, PROD_IMG_DIR, "/images/products", 860, 80);
    doneCount++;
    if (doneCount % 100 === 0 || doneCount === productImgUrls.size) {
      console.log(`   Converted ${doneCount}/${productImgUrls.size} product images...`);
    }
  });

  for (const prod of products) {
    if (prod.thumbnail) {
      prod.thumbnail = await downloadToWebp(prod.thumbnail, PROD_IMG_DIR, "/images/products", 860, 80);
    }
    const mapped = [];
    for (const img of prod.images.slice(0, 4)) {
      const local = await downloadToWebp(img, PROD_IMG_DIR, "/images/products", 860, 80);
      if (local && !mapped.includes(local)) mapped.push(local);
    }
    prod.images = mapped.length > 0 ? mapped : prod.thumbnail ? [prod.thumbnail] : [];
  }

  const brands = [];
  for (const b of brandsRaw) {
    const cleanName = cleanText(b.name);
    const localImg = b.image ? await downloadToWebp(b.image, BRAND_IMG_DIR, "/images/brands", 380, 84) : null;
    const count = products.filter(
      (p) => p.brandId === Number(b.id) || p.brandName.toLowerCase() === cleanName.toLowerCase()
    ).length;
    brands.push({
      id: Number(b.id),
      name: cleanName,
      image: localImg,
      count,
    });
  }

  const categories = [];
  for (const c of categoriesRaw) {
    const cleanName = cleanText(c.name);
    const localImg = c.image ? await downloadToWebp(c.image, CAT_IMG_DIR, "/images/categories", 480, 82) : null;
    const children = (c.children || []).map((ch) => ({
      id: Number(ch.id),
      name: cleanText(ch.name),
      count: products.filter((p) => p.categoryIds.includes(Number(ch.id))).length,
    }));
    const count = products.filter((p) => p.categoryIds.includes(Number(c.id))).length;
    categories.push({
      id: Number(c.id),
      name: cleanName,
      image: localImg,
      count,
      children,
    });
  }

  const shopLogo = shop?.logo ? await downloadToWebp(shop.logo, MEDIA_IMG_DIR, "/images/media", 360, 86) : null;

  const banners = [];
  for (const b of bannersRes?.data || []) {
    if (!b?.image || b.status === "disabled") continue;
    const localImg = await downloadToWebp(b.image, MEDIA_IMG_DIR, "/images/media", 1400, 82);
    banners.push({
      id: Number(b.id),
      title: cleanText(b.title || ""),
      image: localImg,
      position: b.position || "home_top",
      mobileBanner: Boolean(b.mobile_banner),
      url: b.url || null,
    });
  }

  const articles = [];
  for (const post of postsRes?.data || []) {
    const localImg = post.image ? await downloadToWebp(post.image, MEDIA_IMG_DIR, "/images/media", 1000, 82) : null;
    let bodyText = stripHtml(post.body || post.content || post.summary || "");
    if (!bodyText && post.id) {
      try {
        const detail = await fetchJson(`${API_BASE}/storefront/posts/${SHOP_ID}/${post.id}`);
        bodyText = stripHtml(detail?.data?.body || detail?.body || "");
      } catch {
        // ignore
      }
    }
    articles.push({
      id: Number(post.id),
      title: cleanText(post.title),
      summary: cleanText(post.summary || bodyText.slice(0, 220)),
      body: bodyText,
      image: localImg,
      isFeatured: Boolean(post.is_featured),
      createdAt: post.created_at || null,
    });
  }

  const productById = new Map(products.map((p) => [p.id, p]));
  const videos = [];
  for (const v of videosRes?.data || []) {
    const imgs = parseJsonSafe(v.images, []);
    const thumbRaw = v.thumbnail || v.poster || imgs[0]?.url || (typeof imgs[0] === "string" ? imgs[0] : null);
    const localThumb = thumbRaw ? await downloadToWebp(thumbRaw, MEDIA_IMG_DIR, "/images/media", 720, 80) : null;
    const pid = v.product_id ? Number(v.product_id) : v.id ? Number(v.id) : null;
    const matched = pid ? productById.get(pid) : null;
    videos.push({
      id: Number(v.id || videos.length + 1),
      productId: matched ? matched.id : pid,
      name: cleanText(v.name || matched?.name || "LINKO бүтээгдэхүүний видео"),
      price: matched?.price || 0,
      videoUrl: v.product_video_url || v.video_url || null,
      thumbnail: localThumb || matched?.thumbnail || null,
    });
  }

  const catalog = {
    importedAt: new Date().toISOString(),
    source: SHOP_URL,
    shopId: SHOP_ID,
    shop: {
      name: cleanText(shop?.name || "Linko.mn"),
      logo: shopLogo,
      phone: cleanText(shop?.phone || "89003785"),
      email: cleanText(shop?.email || "gwemongolia@gmail.com"),
      address: cleanText(shop?.address || "Мишээл сити, Haiteku, технологи инновацийн төв, K1"),
      facebookUrl: shop?.facebook_url || "https://www.facebook.com/LinkOstore",
      instagramUrl: shop?.instagram_url || "https://www.instagram.com/momax_mongolia/",
      deliveryRule: cleanText(shop?.delivery_rule || ""),
      paymentRule: cleanText(shop?.payment_rule || ""),
      termsOfService: cleanText(shop?.terms_of_service || ""),
    },
    stats: {
      totalProducts: products.length,
      inStockProducts: products.filter((p) => p.inStock).length,
      saleProducts: products.filter((p) => p.discountPercent > 0).length,
      featuredProducts: products.filter((p) => p.isFeatured).length,
      totalCategories: categories.length,
      totalBrands: brands.length,
      totalVideos: videos.length,
      totalArticles: articles.length,
    },
    bestsellerIds,
    banners,
    categories,
    brands,
    videos,
    articles,
    products,
  };

  fs.writeFileSync(path.join(DATA_DIR, "catalog.json"), JSON.stringify(catalog, null, 2), "utf-8");
  console.log("DONE! LINKO catalog summary:");
  console.log(JSON.stringify(catalog.stats, null, 2));
}

main().catch((err) => {
  console.error("IMPORT FAILED:", err);
  process.exit(1);
});
