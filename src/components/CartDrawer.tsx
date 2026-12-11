"use client";

import React from "react";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { formatMnt } from "@/lib/store-config";
import { useStore } from "@/lib/store-context";

export function CartDrawer() {
  const { cart, cartSubtotal, isCartOpen, closeCart, updateCartQty, removeFromCart } = useStore();

  if (!isCartOpen) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 110,
        background: "rgba(9, 12, 18, 0.56)",
        backdropFilter: "blur(6px)",
        display: "flex",
        justifyContent: "flex-end",
      }}
      onClick={closeCart}
    >
      <aside
        style={{
          width: "min(430px, 94vw)",
          height: "100%",
          background: "var(--cool-white)",
          borderLeft: "1px solid var(--border-light)",
          display: "flex",
          flexDirection: "column",
          boxShadow: "-24px 0 60px rgba(0, 0, 0, 0.25)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            padding: "20px 22px",
            borderBottom: "1px solid var(--border-light)",
            background: "var(--pure-white)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <ShoppingBag size={19} color="var(--electric-blue)" />
            <h2 className="ln-display" style={{ margin: 0, fontSize: 20 }}>
              Миний сагс ({cart.reduce((s, i) => s + i.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            className="ln-icon-btn ln-icon-btn-light"
            aria-label="Сагс хаах"
            onClick={closeCart}
          >
            <X size={17} />
          </button>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "18px 22px", display: "grid", gap: 12, alignContent: "start" }}>
          {cart.length === 0 ? (
            <div style={{ textAlign: "center", padding: "56px 16px" }}>
              <ShoppingBag size={40} color="var(--titanium-dim)" style={{ margin: "0 auto 12px" }} />
              <div style={{ fontSize: 16, fontWeight: 700 }}>Таны сагс хоосон байна</div>
              <p style={{ fontSize: 13.5, color: "var(--ink-muted)", margin: "6px 0 20px" }}>
                Ухаалаг цэнэглэгч, повер банк, кейс болон дагалдах хэрэгслүүдээс сонгоорой.
              </p>
              <Link href="/products" className="ln-btn ln-btn-blue" onClick={closeCart}>
                Бүтээгдэхүүн үзэх
              </Link>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={`${item.productId}-${item.variantId || "base"}`}
                style={{
                  display: "grid",
                  gridTemplateColumns: "74px 1fr",
                  gap: 12,
                  padding: 12,
                  borderRadius: 16,
                  background: "var(--pure-white)",
                  border: "1px solid var(--border-light)",
                }}
              >
                <Link
                  href={`/products/${item.productId}`}
                  onClick={closeCart}
                  style={{
                    width: 74,
                    height: 74,
                    borderRadius: 12,
                    background: "var(--cool-white)",
                    padding: 6,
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

                <div style={{ minWidth: 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                    <Link
                      href={`/products/${item.productId}`}
                      onClick={closeCart}
                      style={{
                        fontSize: 13.5,
                        fontWeight: 700,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {item.name}
                    </Link>
                    <button
                      type="button"
                      aria-label="Устгах"
                      onClick={() => removeFromCart(item.productId, item.variantId)}
                      style={{ border: "none", background: "transparent", color: "var(--ink-muted)", cursor: "pointer", padding: 2 }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <div style={{ fontSize: 11.5, color: "var(--ink-muted)", marginTop: 2 }}>
                    {item.brandName}
                    {item.variantName ? ` · ${item.variantName}` : ""}
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 10 }}>
                    <strong style={{ fontSize: 14.5, color: "var(--electric-blue)" }}>
                      {formatMnt(item.price * item.quantity)}
                    </strong>
                    <div
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 8,
                        border: "1px solid var(--border-light)",
                        borderRadius: 999,
                        padding: "3px 8px",
                        background: "var(--cool-white)",
                      }}
                    >
                      <button
                        type="button"
                        aria-label="Хасах"
                        onClick={() => updateCartQty(item.productId, item.quantity - 1, item.variantId)}
                        style={{ border: "none", background: "transparent", cursor: "pointer", padding: 2 }}
                      >
                        <Minus size={13} />
                      </button>
                      <span style={{ fontSize: 13, fontWeight: 700, minWidth: 16, textAlign: "center" }}>
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label="Нэмэх"
                        onClick={() => updateCartQty(item.productId, item.quantity + 1, item.variantId)}
                        style={{ border: "none", background: "transparent", cursor: "pointer", padding: 2 }}
                      >
                        <Plus size={13} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div style={{ padding: "18px 22px 24px", borderTop: "1px solid var(--border-light)", background: "var(--pure-white)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 14 }}>
              <span style={{ color: "var(--ink-muted)" }}>Барааны дүн</span>
              <strong style={{ fontSize: 18 }}>{formatMnt(cartSubtotal)}</strong>
            </div>
            <div style={{ fontSize: 12, color: "var(--ink-muted)", marginBottom: 14 }}>
              УБ төв: 8,000₮ · Захын бүс: 10,000₮ · 24 цагт багтан хүргэнэ
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1.35fr", gap: 10 }}>
              <Link href="/cart" className="ln-btn ln-btn-light" onClick={closeCart}>
                Сагс үзэх
              </Link>
              <Link href="/checkout" className="ln-btn ln-btn-blue" onClick={closeCart}>
                Захиалга өгөх
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
