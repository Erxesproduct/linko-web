import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CATALOG } from "@/lib/catalog";

export const metadata = {
  title: "Албан ёсны брэндүүд | LINKO.MN",
  description: "MOMAX, ESR, APPLE, LDNIO, Energizer, VONIKO — LINKO.MN албан ёсны брэндүүд.",
};

const BRAND_STORY: Record<string, string> = {
  MOMAX: "Qi2 соронзон повер банк, утасгүй цэнэглэгч, GaN аяллын адаптер, ухаалаг байршил тогтоогч ба аудио төхөөрөмжүүд.",
  ESR: "iPhone, iPad хамгаалалтын кейс, дэлгэц ба камерын шил, соронзон машины цэнэглэгч болон ухаалаг гартай кэйс.",
  APPLE: "Apple экосистемийн бүтээгдэхүүн ба албан ёсны дагалдах хэрэгслүүд.",
  LDNIO: "Олон оролттой хурдан цэнэглэгч, уртасгагч залгуур болон эрчим хүчний ухаалаг шийдлүүд.",
  VONIKO: "Өдөр тутмын төхөөрөмжүүдэд зориулсан өндөр багтаамжийн алкалайн болон тусгай баттерэй.",
  ENERGIZER: "Дэлхийд тэргүүлэгч алкалайн, цэнэглэдэг болон товчин баттерэй.",
};

export default function BrandsPage() {
  return (
    <section className="ln-section-tight">
      <div className="ln-container">
        <div className="ln-section-head">
          <div>
            <div className="ln-eyebrow">OFFICIAL BRANDS · {CATALOG.brands.length} БРЭНД</div>
            <h1 className="ln-section-title">Албан ёсны брэндүүд</h1>
            <p className="ln-section-sub">
              LINKO нь олон улсын тэргүүлэгч 6 технологийн брэндийн албан ёсны бүтээгдэхүүнүүдийг нэг дор
              санал болгодог.
            </p>
          </div>
          <Link href="/products" className="ln-btn ln-btn-blue">
            Бүх бүтээгдэхүүн ({CATALOG.products.length})
          </Link>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 20 }}>
          {CATALOG.brands.map((brand) => (
            <Link
              key={brand.id}
              href={`/products?brand=${encodeURIComponent(brand.name)}`}
              className="ln-card"
              style={{ display: "flex", flexDirection: "column", gap: 14 }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 14 }}>
                {brand.image ? (
                  <img
                    src={brand.image}
                    alt={brand.name}
                    style={{ height: 48, width: 120, objectFit: "contain", objectPosition: "left" }}
                  />
                ) : (
                  <strong className="ln-display" style={{ fontSize: 24 }}>{brand.name}</strong>
                )}
                <span className="ln-pill" style={{ background: "var(--ice-blue)", color: "var(--electric-blue)" }}>
                  {brand.count} бүтээгдэхүүн
                </span>
              </div>
              <h2 className="ln-display" style={{ margin: 0, fontSize: 22 }}>{brand.name}</h2>
              <p style={{ margin: 0, fontSize: 13.5, color: "var(--ink-muted)", flex: 1 }}>
                {BRAND_STORY[brand.name.toUpperCase()] || `${brand.name} албан ёсны технологийн бүтээгдэхүүнүүд.`}
              </p>
              <span className="ln-link-more">
                {brand.name} бүгдийг үзэх <ArrowRight size={14} />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
