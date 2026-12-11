import React from "react";
import Link from "next/link";
import { CreditCard, MapPin, Truck } from "lucide-react";
import { formatMnt, STORE_CONFIG } from "@/lib/store-config";

export const metadata = {
  title: "Хүргэлт ба Төлбөрийн нөхцөл | LINKO.MN",
  description: "УБ төвийн бүс 8,000₮, захын бүс 10,000₮ (24 цагт), орон нутгийн шуудан болон OmniWay, StorePay, PocketZero хуваан төлөлт.",
};

export default function DeliveryPage() {
  return (
    <section className="ln-section-tight">
      <div className="ln-container">
        <div className="ln-section-head">
          <div>
            <div className="ln-eyebrow">DELIVERY &amp; PAYMENT · ХҮРГЭЛТ БА ТӨЛБӨР</div>
            <h1 className="ln-section-title">Хүргэлтийн бүс, тариф ба төлбөр</h1>
            <p className="ln-section-sub">
              Захиалга баталгаажсанаас хойш 24 цагт багтан хүргэгдэнэ.
            </p>
          </div>
          <Link href="/products" className="ln-btn ln-btn-blue">Худалдан авалт хийх</Link>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 18, marginBottom: 36 }}>
          {STORE_CONFIG.deliveryZones.map((zone) => (
            <div key={zone.id} className="ln-card" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Truck size={20} color="var(--electric-blue)" />
                <strong style={{ fontSize: 18, color: "var(--electric-blue)" }}>
                  {zone.isRural ? "Шуудангийн зардал тусдаа" : zone.fee === 0 ? "Үнэгүй" : formatMnt(zone.fee)}
                </strong>
              </div>
              <h2 className="ln-display" style={{ margin: 0, fontSize: 20 }}>{zone.title}</h2>
              <div style={{ fontSize: 13, color: "#15803d", fontWeight: 700 }}>⏱ {zone.eta}</div>
              <p style={{ margin: 0, fontSize: 13.5, color: "var(--ink-body)" }}>{zone.coverage}</p>
              <p style={{ margin: "auto 0 0", fontSize: 12.5, color: "var(--ink-muted)" }}>{zone.note}</p>
            </div>
          ))}
        </div>

        {/* Order Statuses */}
        <div className="ln-card" style={{ marginBottom: 36 }}>
          <div className="ln-eyebrow" style={{ marginBottom: 8 }}>ORDER STATUSES</div>
          <h2 className="ln-display" style={{ margin: "0 0 18px", fontSize: 24 }}>Захиалгын төлөвийн үе шатууд</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(195px, 1fr))", gap: 12 }}>
            {STORE_CONFIG.orderStatuses
              .filter((s) => s.step > 0)
              .map((st) => (
                <div key={st.key} style={{ padding: 15, borderRadius: 14, background: "var(--cool-white)", border: "1px solid var(--border-light)" }}>
                  <div style={{ fontSize: 11, fontWeight: 800, color: "var(--electric-blue)" }}>АЛХАМ {st.step}</div>
                  <div style={{ fontSize: 14.5, fontWeight: 700, margin: "4px 0" }}>{st.label}</div>
                  <div style={{ fontSize: 12.5, color: "var(--ink-muted)" }}>{st.description}</div>
                </div>
              ))}
          </div>
        </div>

        {/* Payment & Showroom */}
        <div id="payment" className="ln-card" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 24 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
              <CreditCard size={19} color="var(--electric-blue)" />
              <div className="ln-eyebrow">ТӨЛБӨРИЙН НӨХЦӨЛ</div>
            </div>
            <h2 className="ln-display" style={{ margin: "0 0 10px", fontSize: 22 }}>OmniWay · StorePay · PocketZero</h2>
            <p style={{ margin: 0, fontSize: 14, color: "var(--ink-body)", lineHeight: 1.68 }}>
              {STORE_CONFIG.paymentNote}
            </p>
          </div>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
              <MapPin size={19} color="var(--electric-blue)" />
              <div className="ln-eyebrow">БИЕТ ДЭЛГҮҮР</div>
            </div>
            <h2 className="ln-display" style={{ margin: "0 0 10px", fontSize: 22 }}>HAITEKU Center · MOMAX Store K1</h2>
            <p style={{ margin: "0 0 8px", fontSize: 14, color: "var(--ink-body)" }}>
              {STORE_CONFIG.storeLocation.address}
            </p>
            <div style={{ fontSize: 14, fontWeight: 700 }}>
              Утас: {STORE_CONFIG.phone}, {STORE_CONFIG.altPhone} · {STORE_CONFIG.email}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
