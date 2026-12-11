"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { formatMnt } from "@/lib/store-config";
import { useStore } from "@/lib/store-context";

export default function CartPage() {
  const { cart, cartSubtotal, updateCartQty, removeFromCart } = useStore();

  return (
    <section className="ln-section-tight">
      <div className="ln-container">
        <div className="ln-section-head">
          <div>
            <div className="ln-eyebrow">SHOPPING BAG · МИНИЙ САГС</div>
            <h1 className="ln-section-title">
              Сагсан дахь бүтээгдэхүүн ({cart.reduce((s, i) => s + i.quantity, 0)})
            </h1>
          </div>
          <Link href="/products" className="ln-link-more">
            ← Дэлгүүр рүү буцах
          </Link>
        </div>

        {cart.length === 0 ? (
          <div className="ln-card" style={{ textAlign: "center", padding: "60px 20px" }}>
            <ShoppingBag size={44} color="var(--titanium-dim)" style={{ margin: "0 auto 12px" }} />
            <h2 className="ln-display" style={{ margin: "0 0 8px", fontSize: 24 }}>
              Таны сагс хоосон байна
            </h2>
            <p style={{ margin: "0 0 22px", color: "var(--ink-muted)" }}>
              MOMAX, ESR, Apple accessories болон ухаалаг төхөөрөмжүүдээс сонгоно уу.
            </p>
            <Link href="/products" className="ln-btn ln-btn-blue">
              Бүтээгдэхүүн үзэх <ArrowRight size={15} />
            </Link>
          </div>
        ) : (
          <div className="ln-checkout-grid">
            <div style={{ display: "grid", gap: 14 }}>
              {cart.map((item) => (
                <div
                  key={`${item.productId}-${item.variantId || "base"}`}
                  className="ln-card"
                  style={{ padding: 16, display: "grid", gridTemplateColumns: "92px 1fr", gap: 16, alignItems: "center" }}
                >
                  <Link
                    href={`/products/${item.productId}`}
                    style={{
                      width: 92,
                      height: 92,
                      borderRadius: 14,
                      background: "var(--cool-white)",
                      padding: 8,
                      display: "grid",
                      placeItems: "center",
                    }}
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      style={{ width: "100%", height: "100%", objectFit: "contain" }}
                    />
                  </Link>
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                      <div>
                        <div style={{ fontSize: 11.5, fontWeight: 700, color: "var(--electric-blue)" }}>
                          {item.brandName} · {item.sku}
                        </div>
                        <Link href={`/products/${item.productId}`} style={{ fontSize: 15.5, fontWeight: 700 }}>
                          {item.name}
                        </Link>
                        {item.variantName && (
                          <div style={{ fontSize: 12.5, color: "var(--ink-muted)" }}>Сонголт: {item.variantName}</div>
                        )}
                      </div>
                      <button
                        type="button"
                        aria-label="Устгах"
                        onClick={() => removeFromCart(item.productId, item.variantId)}
                        className="ln-icon-btn ln-icon-btn-light"
                        style={{ width: 34, height: 34 }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 14, flexWrap: "wrap", gap: 10 }}>
                      <div
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 10,
                          border: "1px solid var(--border-light)",
                          borderRadius: 999,
                          padding: "4px 10px",
                          background: "var(--cool-white)",
                        }}
                      >
                        <button
                          type="button"
                          aria-label="Хасах"
                          onClick={() => updateCartQty(item.productId, item.quantity - 1, item.variantId)}
                          style={{ border: "none", background: "transparent", cursor: "pointer" }}
                        >
                          <Minus size={14} />
                        </button>
                        <span style={{ fontWeight: 800, minWidth: 18, textAlign: "center" }}>{item.quantity}</span>
                        <button
                          type="button"
                          aria-label="Нэмэх"
                          onClick={() => updateCartQty(item.productId, item.quantity + 1, item.variantId)}
                          style={{ border: "none", background: "transparent", cursor: "pointer" }}
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <strong style={{ fontSize: 17 }}>{formatMnt(item.price * item.quantity)}</strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <aside className="ln-card" style={{ position: "sticky", top: 96 }}>
              <div className="ln-eyebrow" style={{ marginBottom: 12 }}>ЗАХИАЛГЫН ХУРААНГУЙ</div>
              <div style={{ display: "grid", gap: 9, fontSize: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "var(--ink-muted)" }}>Барааны дүн</span>
                  <strong>{formatMnt(cartSubtotal)}</strong>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "var(--ink-muted)" }}>УБ төвийн хүргэлт</span>
                  <span>8,000₮</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "var(--ink-muted)" }}>УБ захын бүс</span>
                  <span>10,000₮</span>
                </div>
              </div>
              <div style={{ marginTop: 16, paddingTop: 14, borderTop: "1px dashed var(--border-light)", display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                <span style={{ fontWeight: 700 }}>Урьдчилсан дүн</span>
                <strong style={{ fontSize: 22, color: "var(--electric-blue)" }}>{formatMnt(cartSubtotal)}</strong>
              </div>
              <Link href="/checkout" className="ln-btn ln-btn-blue" style={{ width: "100%", marginTop: 18 }}>
                Захиалга баталгаажуулах <ArrowRight size={15} />
              </Link>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
