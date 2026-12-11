"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Package, Printer } from "lucide-react";
import { formatMnt, STORE_CONFIG } from "@/lib/store-config";
import { useStore } from "@/lib/store-context";

function OrdersContent() {
  const searchParams = useSearchParams();
  const newOrderNumber = searchParams.get("new");
  const { orders } = useStore();

  return (
    <section className="ln-section-tight">
      <div className="ln-container">
        <div className="ln-section-head">
          <div>
            <div className="ln-eyebrow">ORDERS &amp; RECEIPTS · ЗАХИАЛГА &amp; БАРИМТ</div>
            <h1 className="ln-section-title">Миний захиалгууд ({orders.length})</h1>
          </div>
          <Link href="/products" className="ln-link-more">Дахин худалдан авах →</Link>
        </div>

        {newOrderNumber && (
          <div
            className="ln-card"
            style={{
              marginBottom: 24,
              background: "#f0fdf4",
              borderColor: "#bbf7d0",
              display: "flex",
              gap: 14,
              alignItems: "flex-start",
            }}
          >
            <CheckCircle2 size={24} color="#15803d" style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <h2 className="ln-display" style={{ margin: "0 0 4px", fontSize: 22, color: "#14532d" }}>
                Захиалга бүртгэгдлээ — #{newOrderNumber}
              </h2>
              <p style={{ margin: 0, fontSize: 14, color: "#166534" }}>
                Таны захиалга амжилттай бүртгэгдлээ. Төлбөр баталгаажсанаас хойш 24 цагт багтан хүргэгдэнэ.
                Нэмэлт тусламж хэрэгтэй бол <strong>{STORE_CONFIG.phone}</strong> дугаараар холбогдоно уу.
              </p>
            </div>
          </div>
        )}

        {orders.length === 0 ? (
          <div className="ln-card" style={{ textAlign: "center", padding: "58px 20px" }}>
            <Package size={44} color="var(--titanium-dim)" style={{ margin: "0 auto 12px" }} />
            <h2 className="ln-display" style={{ margin: "0 0 8px", fontSize: 24 }}>Одоогоор захиалга алга</h2>
            <p style={{ margin: "0 0 20px", color: "var(--ink-muted)" }}>
              Захиалга өгсний дараа таны цахим баримт болон хүргэлтийн явц энд харагдана.
            </p>
            <Link href="/products" className="ln-btn ln-btn-blue">Бүтээгдэхүүн үзэх</Link>
          </div>
        ) : (
          <div style={{ display: "grid", gap: 20 }}>
            {orders.map((order) => {
              const statusDef =
                STORE_CONFIG.orderStatuses.find((s) => s.key === order.status) ||
                STORE_CONFIG.orderStatuses[0];

              return (
                <article key={order.orderNumber} className="ln-card">
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      flexWrap: "wrap",
                      gap: 12,
                      paddingBottom: 14,
                      borderBottom: "1px dashed var(--border-light)",
                      marginBottom: 16,
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 12, color: "var(--ink-muted)", fontWeight: 700 }}>
                        ЗАХИАЛГЫН БАРИМТ · {new Date(order.createdAt).toLocaleString("mn-MN")}
                      </div>
                      <h2 className="ln-display" style={{ margin: "2px 0 0", fontSize: 24 }}>
                        #{order.orderNumber}
                      </h2>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span className="ln-pill" style={{ background: "var(--ice-blue)", color: "var(--electric-blue)", padding: "6px 13px" }}>
                        {statusDef.label}
                      </span>
                      <button
                        type="button"
                        className="ln-btn ln-btn-light ln-btn-sm no-print"
                        onClick={() => window.print()}
                      >
                        <Printer size={14} /> Хэвлэх
                      </button>
                    </div>
                  </div>

                  {/* Status Stepper */}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 8, marginBottom: 18 }}>
                    {STORE_CONFIG.orderStatuses
                      .filter((s) => s.step > 0)
                      .map((st) => {
                        const reached = statusDef.step >= st.step;
                        return (
                          <div
                            key={st.key}
                            style={{
                              padding: "9px 11px",
                              borderRadius: 11,
                              background: reached ? "var(--ice-blue-soft)" : "var(--cool-white)",
                              border: `1px solid ${reached ? "var(--electric-blue)" : "var(--border-light)"}`,
                              fontSize: 12,
                              fontWeight: reached ? 800 : 600,
                              color: reached ? "var(--electric-blue)" : "var(--ink-muted)",
                            }}
                          >
                            {st.step}. {st.label}
                          </div>
                        );
                      })}
                  </div>

                  <div className="ln-checkout-grid" style={{ gap: 18 }}>
                    <div>
                      <div className="ln-eyebrow" style={{ marginBottom: 10 }}>БАРААНЫ ЖАГСААЛТ</div>
                      <div style={{ display: "grid", gap: 8 }}>
                        {order.items.map((item) => (
                          <div
                            key={`${item.productId}-${item.variantId || "base"}`}
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              gap: 12,
                              padding: "10px 12px",
                              borderRadius: 11,
                              background: "var(--cool-white)",
                              fontSize: 13.5,
                            }}
                          >
                            <div>
                              <strong>{item.name}</strong>
                              <div style={{ fontSize: 12, color: "var(--ink-muted)" }}>
                                {item.brandName} · SKU: {item.sku} · {item.quantity}ш
                              </div>
                            </div>
                            <strong>{formatMnt(item.price * item.quantity)}</strong>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div style={{ padding: 16, borderRadius: 14, background: "var(--cool-white)", border: "1px solid var(--border-light)", fontSize: 13.5, display: "grid", gap: 8 }}>
                      <div className="ln-eyebrow">ХҮРГЭЛТ &amp; НИЙТ ДҮН</div>
                      <div><strong>Хүлээн авагч:</strong> {order.customer.name} ({order.customer.phone})</div>
                      <div><strong>Бүс:</strong> {order.deliveryZoneName}</div>
                      <div><strong>Хаяг:</strong> {order.customer.address}</div>
                      <div style={{ marginTop: 6, paddingTop: 10, borderTop: "1px dashed var(--border-light)", display: "grid", gap: 4 }}>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <span>Барааны дүн:</span>
                          <strong>{formatMnt(order.subtotal)}</strong>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <span>Хүргэлт:</span>
                          <strong>{order.deliveryFee === 0 ? "Үнэгүй" : formatMnt(order.deliveryFee)}</strong>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 16, marginTop: 4 }}>
                          <strong>Нийт дүн:</strong>
                          <strong style={{ color: "var(--electric-blue)" }}>{formatMnt(order.total)}</strong>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export default function OrdersPage() {
  return (
    <Suspense fallback={<div style={{ padding: 48, textAlign: "center" }}>Ачаалж байна...</div>}>
      <OrdersContent />
    </Suspense>
  );
}
