import React, { Suspense } from "react";
import { CATALOG } from "@/lib/catalog";
import { CatalogBrowser } from "@/components/CatalogBrowser";

export const metadata = {
  title: "Бүх бүтээгдэхүүн | LINKO.MN",
  description: "MOMAX, ESR, Apple accessories, LDNIO, Energizer, VONIKO бүх технологийн бүтээгдэхүүн.",
};

export default function ProductsPage() {
  return (
    <section className="ln-section-tight">
      <div className="ln-container">
        <div className="ln-section-head">
          <div>
            <div className="ln-eyebrow">COMPLETE CATALOG · {CATALOG.stats.totalProducts} БҮТЭЭГДЭХҮҮН</div>
            <h1 className="ln-section-title">Технологийн бүх бүтээгдэхүүн</h1>
            <p className="ln-section-sub">
              Брэнд, ангилал, төхөөрөмжийн загварын нийцэл болон үлдэгдлээр шүүж сонгоно уу.
            </p>
          </div>
        </div>
        <Suspense fallback={<div style={{ padding: 40, textAlign: "center" }}>Ачаалж байна...</div>}>
          <CatalogBrowser />
        </Suspense>
      </div>
    </section>
  );
}
