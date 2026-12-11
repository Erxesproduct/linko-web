import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BatteryCharging,
  Cpu,
  ExternalLink,
  Gift,
  Headphones,
  MapPin,
  PlayCircle,
  Shield,
  Sparkles,
  Truck,
  Zap,
} from "lucide-react";
import {
  BRAND_IDS,
  CATALOG,
  CATEGORY_IDS,
  getAllArticles,
  getAllVideos,
  getAudioProducts,
  getBatteryProducts,
  getFeaturedProducts,
  getGiftBundles,
  getPowerAndChargingProducts,
  getProductsByBrand,
  getProductsByCategory,
} from "@/lib/catalog";
import type { Product } from "@/lib/types";
import { STORE_CONFIG } from "@/lib/store-config";
import { DeviceFinder } from "@/components/DeviceFinder";
import { ProductCard } from "@/components/ProductCard";

function pickUnique(pool: Product[], used: Set<number>, count: number): Product[] {
  const picked: Product[] = [];
  for (const p of pool) {
    if (!p.inStock || used.has(p.id)) continue;
    used.add(p.id);
    picked.push(p);
    if (picked.length >= count) break;
  }
  return picked;
}

export default function HomePage() {
  const used = new Set<number>();

  const featured = pickUnique(getFeaturedProducts(), used, 4);
  const momaxAll = getProductsByBrand(BRAND_IDS.MOMAX);
  const momaxPick = pickUnique(momaxAll, used, 4);

  const esrAll = getProductsByBrand(BRAND_IDS.ESR);
  const esrPick = pickUnique(esrAll, used, 4);

  const appleAll = getProductsByCategory(CATEGORY_IDS.APPLE);
  const applePick = pickUnique(appleAll, used, 4);

  const powerAll = getPowerAndChargingProducts();
  const powerPick = pickUnique(powerAll, used, 4);

  const audioAll = getAudioProducts();
  const audioPick = pickUnique(audioAll, used, 4);

  const batteryAll = getBatteryProducts();
  const batteryPick = pickUnique(batteryAll, used, 4);

  const giftAll = getGiftBundles();
  const giftPick = pickUnique(giftAll, used, 4);

  const newestPool = [...CATALOG.products]
    .filter((p) => p.inStock)
    .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
  const newArrivals = pickUnique(newestPool, used, 4);

  const articles = getAllArticles();
  const videos = getAllVideos();

  return (
    <>
      {/* 1. CINEMATIC DARK GRAPHITE HERO */}
      <section className="ln-hero">
        <div className="ln-hero-bg">
          <img
            src="/images/hero-linko.webp"
            alt="LINKO — MOMAX, ESR & Smart Lifestyle Technology Showcase"
          />
        </div>
        <div className="ln-hero-scrim" />

        <div className="ln-container">
          <div className="ln-hero-content">
            <div className="ln-hero-pill">
              <Zap size={12} /> {STORE_CONFIG.heroEyebrow}
            </div>

            <h1 className="ln-hero-h1">
              TECHNOLOGY,
              <br />
              <span>BEAUTIFULLY CONNECTED.</span>
            </h1>

            <p className="ln-hero-sub">{STORE_CONFIG.heroSublineMn}</p>

            <div className="ln-hero-ctas">
              <Link href="/products" className="ln-btn ln-btn-blue">
                БҮТЭЭГДЭХҮҮН ҮЗЭХ
                <ArrowRight size={15} />
              </Link>
              <Link href="/brands" className="ln-btn ln-btn-glass">
                БРЭНДҮҮДТЭЙ ТАНИЛЦАХ
              </Link>
            </div>

            <div className="ln-hero-metrics">
              <div className="ln-hero-metric">
                <strong>{CATALOG.stats.totalProducts}</strong>
                <span>Бүртгэлтэй технологи</span>
              </div>
              <div className="ln-hero-metric">
                <strong>{CATALOG.brands.length} брэнд</strong>
                <span>MOMAX · ESR · Apple · LDNIO · VONIKO · Energizer</span>
              </div>
              <div className="ln-hero-metric">
                <strong>24 цаг</strong>
                <span>УБ хүргэлт (8,000₮ / 10,000₮)</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SMART DEVICE-FIRST PRODUCT DISCOVERY */}
      <DeviceFinder />

      {/* 3. A. FEATURED TECHNOLOGY */}
      {featured.length > 0 && (
        <section className="ln-section ln-bg-cool">
          <div className="ln-container">
            <div className="ln-section-head">
              <div>
                <div className="ln-eyebrow">
                  <Sparkles size={12} /> FEATURED TECHNOLOGY
                </div>
                <h2 className="ln-section-title">Онцлох шийдлүүд</h2>
                <p className="ln-section-sub">
                  LINKO-ийн хамгийн эрэлттэй Qi2 цэнэглэлт, MagSafe дагалдах хэрэгсэл болон ухаалаг төхөөрөмжүүд.
                </p>
              </div>
              <Link href="/products?stock=1" className="ln-link-more">
                Бүх бэлэн {CATALOG.stats.inStockProducts} бүтээгдэхүүн <ArrowRight size={15} />
              </Link>
            </div>
            <div className="ln-grid-4">
              {featured.map((prod) => (
                <ProductCard key={prod.id} product={prod} surface="light" />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. B. MOMAX — MAKE EVERYDAY SMARTER (DARK GRAPHITE + TITANIUM) */}
      <section className="ln-section ln-bg-dark">
        <div className="ln-container">
          <div className="ln-section-head">
            <div>
              <div className="ln-eyebrow" style={{ color: "#60a5fa" }}>
                <Zap size={13} /> MOMAX · SMARTER EVERYDAY
              </div>
              <h2 className="ln-section-title" style={{ color: "#ffffff" }}>
                MAKE EVERYDAY SMARTER.
              </h2>
              <p className="ln-section-sub" style={{ color: "var(--titanium)" }}>
                Qi2 соронзон повер банк, утасгүй цэнэглэгч, GaN аяллын адаптер, ухаалаг байршил тогтоогч ба
                өсгөгчийн бүрэн цуглуулга.
              </p>
            </div>
            <Link href="/products?brand=MOMAX" className="ln-btn ln-btn-blue">
              MOMAX ({momaxAll.length}) үзэх <ArrowRight size={15} />
            </Link>
          </div>
          <div className="ln-grid-4">
            {momaxPick.map((prod) => (
              <ProductCard key={prod.id} product={prod} surface="dark" />
            ))}
          </div>
        </div>
      </section>

      {/* 5. C. ESR — PROTECT WHAT MATTERS (PURE WHITE + TITANIUM) */}
      <section className="ln-section ln-bg-white">
        <div className="ln-container">
          <div className="ln-section-head">
            <div>
              <div className="ln-eyebrow">
                <Shield size={13} /> ESR · PROTECTION MEETS DESIGN
              </div>
              <h2 className="ln-section-title">PROTECT WHAT MATTERS.</h2>
              <p className="ln-section-sub">
                iPhone болон iPad-д зориулсан соронзон хамгаалалтын кейс, дэлгэц ба камерын шил, ухаалаг
                гартай кэйс болон машины соронзон цэнэглэгч.
              </p>
            </div>
            <Link href="/products?brand=ESR" className="ln-btn ln-btn-dark">
              ESR ({esrAll.length}) үзэх <ArrowRight size={15} />
            </Link>
          </div>
          <div className="ln-grid-4">
            {esrPick.map((prod) => (
              <ProductCard key={prod.id} product={prod} surface="light" />
            ))}
          </div>
        </div>
      </section>

      {/* 6. D. APPLE ECOSYSTEM & COMPATIBLE ACCESSORIES */}
      {applePick.length > 0 && (
        <section className="ln-section ln-bg-ice">
          <div className="ln-container">
            <div className="ln-section-head">
              <div>
                <div className="ln-eyebrow">
                  <Cpu size={13} /> APPLE ECOSYSTEM
                </div>
                <h2 className="ln-section-title">Apple &amp; Тохирох дагалдах</h2>
                <p className="ln-section-sub">
                  Apple төхөөрөмжүүд болон iPhone, iPad, Mac, AirPods-д зориулан бүтээсэн албан ёсны болон
                  гуравдагч брэндийн (MOMAX, ESR) нийцтэй хэрэгслүүд.
                </p>
              </div>
              <Link href={`/products?category=${CATEGORY_IDS.APPLE}`} className="ln-link-more">
                Apple ангилал ({appleAll.length}) <ArrowRight size={15} />
              </Link>
            </div>
            <div className="ln-grid-4">
              {applePick.map((prod) => (
                <ProductCard key={prod.id} product={prod} surface="light" />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. E. POWER & CHARGING (CHARCOAL) */}
      {powerPick.length > 0 && (
        <section className="ln-section ln-bg-charcoal">
          <div className="ln-container">
            <div className="ln-section-head">
              <div>
                <div className="ln-eyebrow" style={{ color: "#60a5fa" }}>
                  <BatteryCharging size={14} /> POWER &amp; CHARGING
                </div>
                <h2 className="ln-section-title" style={{ color: "#ffffff" }}>
                  Эрчим хүч ба хурдан цэнэглэлт
                </h2>
                <p className="ln-section-sub" style={{ color: "var(--titanium)" }}>
                  5000mAh–30000mAh повер банк, GaN цэнэглэгч, LDNIO олон оролттой уртасгагч залгуур болон
                  аяллын адаптерууд.
                </p>
              </div>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <Link href={`/products?category=${CATEGORY_IDS.POWER_BANKS}`} className="ln-btn ln-btn-glass ln-btn-sm">
                  Повер банк
                </Link>
                <Link href={`/products?category=${CATEGORY_IDS.CHARGERS}`} className="ln-btn ln-btn-blue ln-btn-sm">
                  Цэнэглэгч ({powerAll.length}) →
                </Link>
              </div>
            </div>
            <div className="ln-grid-4">
              {powerPick.map((prod) => (
                <ProductCard key={prod.id} product={prod} surface="dark" />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 8. F. AUDIO & G. BATTERIES + H. GIFTS (CLEAN CONTRAST SHELVES) */}
      {audioPick.length > 0 && (
        <section className="ln-section ln-bg-cool">
          <div className="ln-container">
            <div className="ln-section-head">
              <div>
                <div className="ln-eyebrow">
                  <Headphones size={13} /> AUDIO &amp; ENTERTAINMENT
                </div>
                <h2 className="ln-section-title">Чихэвч ба Bluetooth өсгөгч</h2>
              </div>
              <div style={{ display: "flex", gap: 12 }}>
                <Link href={`/products?category=${CATEGORY_IDS.EARPHONES}`} className="ln-link-more">
                  Чихэвч →
                </Link>
                <Link href={`/products?category=${CATEGORY_IDS.SPEAKERS}`} className="ln-link-more">
                  Өсгөгч →
                </Link>
              </div>
            </div>
            <div className="ln-grid-4">
              {audioPick.map((prod) => (
                <ProductCard key={prod.id} product={prod} surface="light" />
              ))}
            </div>
          </div>
        </section>
      )}

      {batteryPick.length > 0 && (
        <section className="ln-section ln-bg-white" style={{ borderTop: "1px solid var(--border-light)" }}>
          <div className="ln-container">
            <div className="ln-section-head">
              <div>
                <div className="ln-eyebrow">ENERGIZER · VONIKO · DAILY ESSENTIALS</div>
                <h2 className="ln-section-title">Баттерэй ба өдөр тутмын эрчим хүч</h2>
                <p className="ln-section-sub">
                  Албан ёсны Energizer болон VONIKO алкалайн, цэнэглэдэг, товчин баттерэйнууд.
                </p>
              </div>
              <Link href={`/products?category=${CATEGORY_IDS.BATTERIES}`} className="ln-link-more">
                Бүх баттерэй ({batteryAll.length}) <ArrowRight size={15} />
              </Link>
            </div>
            <div className="ln-grid-4">
              {batteryPick.map((prod) => (
                <ProductCard key={prod.id} product={prod} surface="light" />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* GIFT BUNDLES & NEW ARRIVALS */}
      {giftPick.length > 0 && (
        <section className="ln-section ln-bg-cool" style={{ borderTop: "1px solid var(--border-light)" }}>
          <div className="ln-container">
            <div className="ln-section-head">
              <div>
                <div className="ln-eyebrow">
                  <Gift size={13} /> GIFT COLLECTIONS
                </div>
                <h2 className="ln-section-title">Бэлгийн багцууд</h2>
                <p className="ln-section-sub">
                  Технологийн хэрэгцээтэй багцууд — бодит бэлэн үлдэгдэл ба үнээр.
                </p>
              </div>
              <Link href={`/products?category=${CATEGORY_IDS.GIFT_BUNDLES}`} className="ln-link-more">
                Бүх багцууд ({giftAll.length}) <ArrowRight size={15} />
              </Link>
            </div>
            <div className="ln-grid-4">
              {giftPick.map((prod) => (
                <ProductCard key={prod.id} product={prod} surface="light" />
              ))}
            </div>
          </div>
        </section>
      )}

      {newArrivals.length > 0 && (
        <section className="ln-section ln-bg-white" style={{ borderTop: "1px solid var(--border-light)" }}>
          <div className="ln-container">
            <div className="ln-section-head">
              <div>
                <div className="ln-eyebrow">NEW ARRIVALS · ШИНЭЭР ИРСЭН</div>
                <h2 className="ln-section-title">Шинэ бараанууд</h2>
              </div>
              <Link href="/products?sort=newest" className="ln-link-more">
                Шинэ бүгдийг үзэх <ArrowRight size={15} />
              </Link>
            </div>
            <div className="ln-grid-4">
              {newArrivals.map((prod) => (
                <ProductCard key={prod.id} product={prod} surface="light" />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 9. TECHNOLOGY JOURNAL, PRODUCT VIDEOS & OFFICIAL SOCIAL CHANNELS */}
      <section className="ln-section ln-bg-dark">
        <div className="ln-container">
          <div className="ln-section-head">
            <div>
              <div className="ln-eyebrow" style={{ color: "#60a5fa" }}>
                TECHNOLOGY JOURNAL &amp; DEMO VIDEOS
              </div>
              <h2 className="ln-section-title" style={{ color: "#ffffff" }}>
                Нийтлэл, видео ба албан ёсны сувгууд
              </h2>
            </div>
            <Link href="/journal" className="ln-btn ln-btn-glass ln-btn-sm">
              Бүх нийтлэл &amp; {videos.length} видео →
            </Link>
          </div>

          {/* 2 Real Official Articles */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
              gap: 20,
              marginBottom: 32,
            }}
          >
            {articles.map((art) => (
              <Link
                key={art.id}
                href={`/journal#article-${art.id}`}
                className="ln-card-dark"
                style={{ padding: 0, overflow: "hidden", display: "flex", flexDirection: "column" }}
              >
                {art.image && (
                  <div style={{ aspectRatio: "16 / 9", overflow: "hidden", background: "#0d1015" }}>
                    <img
                      src={art.image}
                      alt={art.title}
                      loading="lazy"
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  </div>
                )}
                <div style={{ padding: 22, flex: 1, display: "flex", flexDirection: "column" }}>
                  <h3 className="ln-display" style={{ margin: "0 0 8px", fontSize: 20, color: "#ffffff" }}>
                    {art.title}
                  </h3>
                  <p style={{ margin: "0 0 14px", fontSize: 13.5, color: "var(--titanium)" }}>
                    {art.summary}
                  </p>
                  <span style={{ marginTop: "auto", fontSize: 12.5, fontWeight: 700, color: "#60a5fa" }}>
                    Нийтлэл унших →
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {/* Curated Real Product Videos + Social Links */}
          <div className="ln-grid-4" style={{ marginBottom: 28 }}>
            {videos.slice(0, 4).map((vid) => (
              <a
                key={vid.id}
                href={vid.videoUrl || "/journal"}
                target={vid.videoUrl ? "_blank" : undefined}
                rel={vid.videoUrl ? "noopener noreferrer" : undefined}
                className="ln-card-dark"
                style={{ padding: 12, display: "flex", flexDirection: "column", gap: 10 }}
              >
                {vid.thumbnail && (
                  <div style={{ position: "relative", aspectRatio: "16 / 10", borderRadius: 12, overflow: "hidden", background: "#ffffff" }}>
                    <img
                      src={vid.thumbnail}
                      alt={vid.name}
                      loading="lazy"
                      style={{ width: "100%", height: "100%", objectFit: "contain", padding: 8 }}
                    />
                    <span
                      style={{
                        position: "absolute",
                        inset: 0,
                        display: "grid",
                        placeItems: "center",
                        background: "rgba(17,19,22,0.28)",
                      }}
                    >
                      <PlayCircle size={36} color="#ffffff" />
                    </span>
                  </div>
                )}
                <div style={{ fontSize: 13.5, fontWeight: 700, color: "#ffffff" }}>{vid.name}</div>
              </a>
            ))}
          </div>

          {/* Official Social Hub Strip */}
          <div
            className="ln-card-dark"
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 14,
              background: "rgba(52,120,246,0.1)",
              borderColor: "rgba(52,120,246,0.3)",
            }}
          >
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.14em", color: "var(--ice-blue)" }}>
                OFFICIAL SOCIAL CHANNELS
              </div>
              <div style={{ fontSize: 15, fontWeight: 700, marginTop: 3 }}>
                Шинэ загварууд болон бүтээгдэхүүний туршилтуудыг албан ёсны сувгуудаас үзээрэй
              </div>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {[
                { label: "LinkO Facebook", href: STORE_CONFIG.social.facebook },
                { label: "MOMAX Instagram", href: STORE_CONFIG.social.instagram },
                { label: "MOMAX MN FB", href: STORE_CONFIG.social.momaxFacebook },
                { label: "ESR Mongolia FB", href: STORE_CONFIG.social.esrFacebook },
                { label: "ESR Mongolia IG", href: STORE_CONFIG.social.esrInstagram },
              ].map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ln-btn ln-btn-glass ln-btn-sm"
                >
                  {s.label} <ExternalLink size={12} />
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 10. HAITEKU SHOWROOM & VERIFIED DELIVERY */}
      <section className="ln-section-tight ln-bg-cool">
        <div className="ln-container">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 18 }}>
            <div className="ln-card" style={{ padding: 22 }}>
              <MapPin size={20} color="var(--electric-blue)" />
              <h3 className="ln-display" style={{ margin: "10px 0 6px", fontSize: 19 }}>
                HAITEKU Center · MOMAX Store K1
              </h3>
              <p style={{ margin: 0, fontSize: 13.5, color: "var(--ink-muted)" }}>
                {STORE_CONFIG.storeLocation.address}. Утас: {STORE_CONFIG.phone}, {STORE_CONFIG.altPhone}.
              </p>
            </div>
            <div className="ln-card" style={{ padding: 22 }}>
              <Truck size={20} color="var(--electric-blue)" />
              <h3 className="ln-display" style={{ margin: "10px 0 6px", fontSize: 19 }}>
                24 цагийн хүргэлт
              </h3>
              <p style={{ margin: 0, fontSize: 13.5, color: "var(--ink-muted)" }}>
                УБ төвийн бүс: 8,000₮ · Захын бүс: 10,000₮ · Орон нутаг: Шуудангаар илгээнэ.
              </p>
            </div>
            <div className="ln-card" style={{ padding: 22 }}>
              <Shield size={20} color="#15803d" />
              <h3 className="ln-display" style={{ margin: "10px 0 6px", fontSize: 19 }}>
                4–6 хуваан төлөлт
              </h3>
              <p style={{ margin: 0, fontSize: 13.5, color: "var(--ink-muted)" }}>
                OmniWay, StorePay, PocketZero нөхцөл. Төлбөр баталгаажсаны дараа хүргэлт хийгдэнэ.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
