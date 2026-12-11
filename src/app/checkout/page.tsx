"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, CreditCard, ShieldCheck, Truck } from "lucide-react";
import { calculateDeliveryFee, formatMnt, STORE_CONFIG } from "@/lib/store-config";
import { useStore } from "@/lib/store-context";

const DISTRICTS = [
  "Сүхбаатар дүүрэг",
  "Хан-Уул дүүрэг",
  "Баянзүрх дүүрэг",
  "Чингэлтэй дүүрэг",
  "Баянгол дүүрэг",
  "Сонгинохайрхан дүүрэг",
  "Налайх / Багануур",
  "Орон нутаг (Шуудан)",
];

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, cartSubtotal, placeOrder } = useStore();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [district, setDistrict] = useState(DISTRICTS[0]);
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [zoneId, setZoneId] = useState(STORE_CONFIG.deliveryZones[0].id);
  const [paymentMethod, setPaymentMethod] = useState<
    "qpay_pending" | "installment_pending" | "store_pickup_pay"
  >("qpay_pending");
  const [error, setError] = useState<string | null>(null);

  const selectedZone =
    STORE_CONFIG.deliveryZones.find((z) => z.id === zoneId) || STORE_CONFIG.deliveryZones[0];
  const deliveryFee = calculateDeliveryFee(zoneId);
  const total = cartSubtotal + deliveryFee;

  if (cart.length === 0) {
    return (
      <section className="ln-section-tight">
        <div className="ln-container">
          <div className="ln-card" style={{ textAlign: "center", padding: "58px 20px" }}>
            <h1 className="ln-display" style={{ margin: "0 0 8px", fontSize: 26 }}>Сагс хоосон байна</h1>
            <p style={{ margin: "0 0 22px", color: "var(--ink-muted)" }}>
              Захиалга өгөхийн өмнө сагсандаа бүтээгдэхүүн нэмнэ үү.
            </p>
            <Link href="/products" className="ln-btn ln-btn-blue">Бүтээгдэхүүн сонгох</Link>
          </div>
        </div>
      </section>
    );
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      setError("Хүлээн авагчийн нэр болон утасны дугаараа оруулна уу.");
      return;
    }
    if (!selectedZone.isPickup && !address.trim()) {
      setError("Хүргэлтийн дэлгэрэнгүй хаягаа оруулна уу.");
      return;
    }
    setError(null);

    const order = placeOrder({
      paymentMethod,
      deliveryZoneId: selectedZone.id,
      deliveryZoneName: selectedZone.title,
      deliveryFee,
      subtotal: cartSubtotal,
      total,
      customer: {
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        district: selectedZone.isPickup ? "HAITEKU K1" : district,
        address: selectedZone.isPickup
          ? STORE_CONFIG.storeLocation.address
          : `${district}, ${address.trim()}`,
        notes: notes.trim() || undefined,
      },
      items: cart,
    });

    router.push(`/orders?new=${encodeURIComponent(order.orderNumber)}`);
  }

  return (
    <section className="ln-section-tight">
      <div className="ln-container">
        <div className="ln-section-head">
          <div>
            <div className="ln-eyebrow">CHECKOUT · ЗАХИАЛГА БАТАЛГААЖУУЛАХ</div>
            <h1 className="ln-section-title">Хүргэлтийн бүс ба захиалгын мэдээлэл</h1>
          </div>
          <Link href="/cart" className="ln-link-more">← Сагс руу буцах</Link>
        </div>

        <form onSubmit={handleSubmit} className="ln-checkout-grid">
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            {/* 1. Delivery Zones */}
            <div className="ln-card">
              <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 14 }}>
                <Truck size={19} color="var(--electric-blue)" />
                <h2 className="ln-display" style={{ margin: 0, fontSize: 20 }}>1. Хүргэлтийн бүс сонгох</h2>
              </div>
              <div style={{ display: "grid", gap: 10 }}>
                {STORE_CONFIG.deliveryZones.map((zone) => {
                  const active = zone.id === zoneId;
                  return (
                    <label
                      key={zone.id}
                      style={{
                        display: "flex",
                        gap: 12,
                        alignItems: "flex-start",
                        padding: 14,
                        borderRadius: 14,
                        border: `1.5px solid ${active ? "var(--electric-blue)" : "var(--border-light)"}`,
                        background: active ? "var(--ice-blue-soft)" : "var(--cool-white)",
                        cursor: "pointer",
                      }}
                    >
                      <input
                        type="radio"
                        name="deliveryZone"
                        checked={active}
                        onChange={() => setZoneId(zone.id)}
                        style={{ marginTop: 4 }}
                      />
                      <div style={{ flex: 1 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                          <strong style={{ fontSize: 14 }}>{zone.title}</strong>
                          <strong style={{ color: "var(--electric-blue)" }}>
                            {zone.isRural ? "Шуудангийн зардал тусдаа" : zone.fee === 0 ? "Үнэгүй" : formatMnt(zone.fee)}
                          </strong>
                        </div>
                        <div style={{ fontSize: 12.5, color: "var(--ink-muted)", marginTop: 2 }}>{zone.coverage}</div>
                        <div style={{ fontSize: 12, color: "#15803d", fontWeight: 700, marginTop: 2 }}>⏱ {zone.eta}</div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* 2. Customer Info */}
            <div className="ln-card">
              <h2 className="ln-display" style={{ margin: "0 0 14px", fontSize: 20 }}>2. Хүлээн авагчийн мэдээлэл</h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
                <div>
                  <label htmlFor="ln-name" style={{ display: "block", fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
                    Овог, нэр *
                  </label>
                  <input
                    id="ln-name"
                    type="text"
                    required
                    className="ln-input"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ж.нь: Б.Тэмүүлэн"
                  />
                </div>
                <div>
                  <label htmlFor="ln-phone" style={{ display: "block", fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
                    Утасны дугаар *
                  </label>
                  <input
                    id="ln-phone"
                    type="tel"
                    required
                    className="ln-input"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="8900xxxx"
                  />
                </div>
                <div>
                  <label htmlFor="ln-email" style={{ display: "block", fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
                    И-мэйл (заавал биш)
                  </label>
                  <input
                    id="ln-email"
                    type="email"
                    className="ln-input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                  />
                </div>
                {!selectedZone.isPickup && (
                  <div>
                    <label htmlFor="ln-district" style={{ display: "block", fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
                      Дүүрэг / Бүс
                    </label>
                    <select
                      id="ln-district"
                      className="ln-input"
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                    >
                      {DISTRICTS.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {!selectedZone.isPickup && (
                <div style={{ marginTop: 14 }}>
                  <label htmlFor="ln-address" style={{ display: "block", fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
                    Дэлгэрэнгүй хаяг *
                  </label>
                  <textarea
                    id="ln-address"
                    required
                    rows={3}
                    className="ln-input"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Хороо, хотхон, байр, орц, тоот..."
                  />
                </div>
              )}

              <div style={{ marginTop: 14 }}>
                <label htmlFor="ln-notes" style={{ display: "block", fontSize: 13, fontWeight: 700, marginBottom: 6 }}>
                  Нэмэлт тэмдэглэл
                </label>
                <input
                  id="ln-notes"
                  type="text"
                  className="ln-input"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ж.нь: Хүргэлтийн цагийн хүсэлт"
                />
              </div>
            </div>

            {/* 3. Payment Confirmation */}
            <div className="ln-card">
              <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 14 }}>
                <CreditCard size={19} color="var(--electric-blue)" />
                <h2 className="ln-display" style={{ margin: 0, fontSize: 20 }}>3. Төлбөрийн нөхцөл</h2>
              </div>

              <div style={{ display: "grid", gap: 10 }}>
                {[
                  {
                    id: "qpay_pending" as const,
                    title: "QPay / Онлайн нэхэмжлэл (erxes админ тохиргоо хүлээгдэж буй)",
                    desc: "Захиалга бүртгэгдэж, LINKO-ийн менежер тантай холбогдон төлбөр баталгаажуулснаар 24 цагт хүргэнэ.",
                  },
                  {
                    id: "installment_pending" as const,
                    title: "OmniWay · StorePay · PocketZero (4–6 хуваан төлөлт)",
                    desc: "Хуваан төлөлтийн баталгаажуулалтыг дэлгүүрийн менежер холбогдож гүйцэтгэнэ.",
                  },
                  {
                    id: "store_pickup_pay" as const,
                    title: "Мишээл сити, HAITEKU K1 дэлгүүр дээр төлөх",
                    desc: "Дэлгүүр дээр биетээр шалган хүлээн авах үедээ төлнө.",
                  },
                ].map((opt) => {
                  const active = paymentMethod === opt.id;
                  return (
                    <label
                      key={opt.id}
                      style={{
                        display: "flex",
                        gap: 12,
                        alignItems: "flex-start",
                        padding: 14,
                        borderRadius: 14,
                        border: `1.5px solid ${active ? "var(--electric-blue)" : "var(--border-light)"}`,
                        background: active ? "var(--ice-blue-soft)" : "var(--cool-white)",
                        cursor: "pointer",
                      }}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={active}
                        onChange={() => setPaymentMethod(opt.id)}
                        style={{ marginTop: 4 }}
                      />
                      <div>
                        <strong style={{ fontSize: 13.5 }}>{opt.title}</strong>
                        <div style={{ fontSize: 12.5, color: "var(--ink-muted)", marginTop: 2 }}>{opt.desc}</div>
                      </div>
                    </label>
                  );
                })}
              </div>

              {error && (
                <div
                  style={{
                    marginTop: 14,
                    padding: 12,
                    borderRadius: 12,
                    background: "#fee2e2",
                    color: "#b91c1c",
                    display: "flex",
                    gap: 8,
                    alignItems: "center",
                    fontSize: 13.5,
                    fontWeight: 700,
                  }}
                >
                  <AlertCircle size={17} />
                  <span>{error}</span>
                </div>
              )}
            </div>
          </div>

          {/* Order Summary Sidebar */}
          <aside className="ln-card" style={{ position: "sticky", top: 96 }}>
            <div className="ln-eyebrow" style={{ marginBottom: 14 }}>
              ЗАХИАЛГЫН ЖАГСААЛТ ({cart.reduce((s, i) => s + i.quantity, 0)})
            </div>

            <div style={{ display: "grid", gap: 10, maxHeight: 280, overflowY: "auto", marginBottom: 16 }}>
              {cart.map((item) => (
                <div
                  key={`${item.productId}-${item.variantId || "base"}`}
                  style={{ display: "flex", gap: 10, alignItems: "center", padding: 8, borderRadius: 12, background: "var(--cool-white)" }}
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    style={{ width: 46, height: 46, objectFit: "contain", borderRadius: 9, background: "#fff", padding: 3 }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                      {item.name}
                    </div>
                    <div style={{ fontSize: 11.5, color: "var(--ink-muted)" }}>
                      {item.quantity} × {formatMnt(item.price)}
                    </div>
                  </div>
                  <strong style={{ fontSize: 13.5 }}>{formatMnt(item.price * item.quantity)}</strong>
                </div>
              ))}
            </div>

            <div style={{ display: "grid", gap: 9, fontSize: 14, paddingTop: 14, borderTop: "1px dashed var(--border-light)" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--ink-muted)" }}>Барааны дүн</span>
                <strong>{formatMnt(cartSubtotal)}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--ink-muted)" }}>Хүргэлт</span>
                <strong>{deliveryFee === 0 ? "Үнэгүй" : formatMnt(deliveryFee)}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", paddingTop: 10, borderTop: "1px solid var(--border-light)" }}>
                <span style={{ fontWeight: 800 }}>Нийт төлөх</span>
                <strong style={{ fontSize: 22, color: "var(--electric-blue)" }}>{formatMnt(total)}</strong>
              </div>
            </div>

            <button type="submit" className="ln-btn ln-btn-blue" style={{ width: "100%", marginTop: 18, padding: "14px 20px" }}>
              <CheckCircle2 size={17} /> Захиалга бүртгүүлэх
            </button>

            <div style={{ marginTop: 14, display: "flex", gap: 8, fontSize: 12, color: "var(--ink-muted)" }}>
              <ShieldCheck size={16} color="#15803d" style={{ flexShrink: 0, marginTop: 1 }} />
              <span>Утас: <strong>{STORE_CONFIG.phone}</strong> · Мишээл сити, HAITEKU K1</span>
            </div>
          </aside>
        </form>
      </div>
    </section>
  );
}
