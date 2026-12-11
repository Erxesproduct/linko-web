"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Cpu,
  Heart,
  Info,
  Minus,
  PlayCircle,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Truck,
  X,
  ZoomIn,
} from "lucide-react";
import type { Product, ProductVariant } from "@/lib/types";
import { formatMnt, STORE_CONFIG } from "@/lib/store-config";
import { useStore } from "@/lib/store-context";
import { ProductCard } from "./ProductCard";

interface ProductDetailClientProps {
  product: Product;
  related: Product[];
}

export function ProductDetailClient({ product, related }: ProductDetailClientProps) {
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const images = product.images.length > 0 ? product.images : [product.thumbnail];
  const [activeIdx, setActiveIdx] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  const firstAvail = useMemo(
    () => product.variants.find((v) => v.inStock && v.stock > 0) || null,
    [product.variants]
  );
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(firstAvail);
  const [quantity, setQuantity] = useState(1);

  const activePrice = selectedVariant ? selectedVariant.price : product.price;
  const maxStock = selectedVariant ? Math.max(1, selectedVariant.stock) : Math.max(1, product.stock);
  const wishlisted = isWishlisted(product.id);

  function handleAdd() {
    if (!product.inStock) return;
    if (product.variants.length > 0 && !selectedVariant) return;
    addToCart(product, quantity, selectedVariant || undefined);
  }

  return (
    <section className="ln-section-tight">
      <div className="ln-container">
        <nav
          aria-label="Зам"
          style={{ display: "flex", flexWrap: "wrap", gap: 8, fontSize: 12.5, color: "var(--ink-muted)", marginBottom: 24 }}
        >
          <Link href="/">Нүүр</Link>
          <span>/</span>
          <Link href="/products">Бүтээгдэхүүн</Link>
          <span>/</span>
          <span style={{ color: "var(--ink-dark)", fontWeight: 700 }}>{product.name}</span>
        </nav>

        <div className="ln-pdp-grid">
          {/* Gallery */}
          <div>
            <div
              onClick={() => setZoomOpen(true)}
              style={{
                position: "relative",
                aspectRatio: "1 / 1",
                borderRadius: 24,
                background: "var(--pure-white)",
                border: "1px solid var(--border-light)",
                padding: 24,
                display: "grid",
                placeItems: "center",
                cursor: "zoom-in",
                overflow: "hidden",
              }}
            >
              <img
                src={images[activeIdx] || product.thumbnail}
                alt={product.name}
                style={{ width: "100%", height: "100%", objectFit: "contain" }}
              />
              <span
                className="ln-pill"
                style={{
                  position: "absolute",
                  bottom: 14,
                  right: 14,
                  background: "rgba(17,19,22,0.82)",
                  color: "#ffffff",
                }}
              >
                <ZoomIn size={13} /> Томруулах
              </span>
              {product.discountPercent > 0 && (
                <span
                  className="ln-pill"
                  style={{
                    position: "absolute",
                    top: 14,
                    left: 14,
                    background: "var(--electric-blue)",
                    color: "#ffffff",
                    padding: "6px 12px",
                  }}
                >
                  -{product.discountPercent}%
                </span>
              )}
            </div>

            {images.length > 1 && (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(74px, 1fr))",
                  gap: 10,
                  marginTop: 12,
                }}
              >
                {images.map((img, idx) => (
                  <button
                    key={img}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    style={{
                      aspectRatio: "1 / 1",
                      borderRadius: 12,
                      padding: 6,
                      background: "var(--pure-white)",
                      border: `2px solid ${idx === activeIdx ? "var(--electric-blue)" : "var(--border-light)"}`,
                      cursor: "pointer",
                    }}
                  >
                    <img
                      src={img}
                      alt={`${product.name} ${idx + 1}`}
                      style={{ width: "100%", height: "100%", objectFit: "contain" }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info & Technical Specs */}
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", marginBottom: 8 }}>
                <Link
                  href={`/products?brand=${encodeURIComponent(product.brandName)}`}
                  className="ln-pill"
                  style={{ background: "var(--ice-blue)", color: "var(--electric-blue)" }}
                >
                  {product.brandName}
                </Link>
                <span className="ln-tech" style={{ fontSize: 12, color: "var(--ink-muted)", fontWeight: 600 }}>
                  SKU: {product.sku}
                </span>
                <span
                  className="ln-pill"
                  style={{
                    background: product.inStock ? "#dcfce7" : "#fee2e2",
                    color: product.inStock ? "#15803d" : "#b91c1c",
                  }}
                >
                  {product.inStock ? `Бэлэн (${product.stock} ширхэг)` : "Дууссан"}
                </span>
              </div>

              <h1 className="ln-display" style={{ margin: 0, fontSize: "clamp(24px, 3.2vw, 34px)", lineHeight: 1.15 }}>
                {product.name}
              </h1>

              <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginTop: 14, fontVariantNumeric: "tabular-nums" }}>
                <strong style={{ fontSize: 30, fontWeight: 800, color: "var(--ink-dark)" }}>
                  {formatMnt(activePrice)}
                </strong>
                {product.compareAtPrice && (
                  <span style={{ fontSize: 17, color: "var(--ink-muted)", textDecoration: "line-through" }}>
                    {formatMnt(product.compareAtPrice)}
                  </span>
                )}
              </div>
            </div>

            {/* Verified Device Compatibility */}
            {product.compatibleModels.length > 0 && (
              <div className="ln-card" style={{ padding: 16, background: "var(--ice-blue-soft)", borderColor: "rgba(52,120,246,0.25)" }}>
                <div className="ln-eyebrow" style={{ marginBottom: 10 }}>
                  <Cpu size={13} /> БАТАЛГААЖСАН ТӨХӨӨРӨМЖИЙН НИЙЦЭЛ
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
                  {product.compatibleModels.map((model) => (
                    <Link
                      key={model}
                      href={`/products?device=${encodeURIComponent(model)}`}
                      className="ln-tech"
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 5,
                        padding: "5px 11px",
                        borderRadius: 9,
                        background: "var(--pure-white)",
                        border: "1px solid rgba(52,120,246,0.28)",
                        fontSize: 12.5,
                        fontWeight: 700,
                        color: "var(--ink-dark)",
                      }}
                    >
                      <CheckCircle2 size={13} color="var(--electric-blue)" />
                      {model}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Variants (if any) */}
            {product.variants.length > 0 && (
              <div className="ln-card" style={{ padding: 16 }}>
                <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10 }}>
                  {product.variants[0].optionTitle || "Сонголт"}:
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {product.variants.map((v) => {
                    const active = selectedVariant?.id === v.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        disabled={!v.inStock}
                        onClick={() => {
                          setSelectedVariant(v);
                          setQuantity((q) => Math.min(q, Math.max(1, v.stock)));
                        }}
                        style={{
                          padding: "9px 14px",
                          borderRadius: 11,
                          border: active
                            ? "2px solid var(--electric-blue)"
                            : "1.5px solid var(--border-light)",
                          background: active ? "var(--ice-blue-soft)" : "var(--pure-white)",
                          color: v.inStock ? "var(--ink-dark)" : "var(--ink-muted)",
                          textDecoration: v.inStock ? "none" : "line-through",
                          fontSize: 13,
                          fontWeight: 700,
                          cursor: v.inStock ? "pointer" : "not-allowed",
                        }}
                      >
                        {v.name} {v.inStock ? `(${v.stock})` : "(Дууссан)"}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantity & CTA */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "8px 14px",
                  borderRadius: 999,
                  background: "var(--pure-white)",
                  border: "1.5px solid var(--border-light)",
                }}
              >
                <button
                  type="button"
                  aria-label="Тоо хасах"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  style={{ border: "none", background: "transparent", cursor: "pointer", padding: 4 }}
                >
                  <Minus size={15} />
                </button>
                <span style={{ fontSize: 15, fontWeight: 800, minWidth: 22, textAlign: "center" }}>{quantity}</span>
                <button
                  type="button"
                  aria-label="Тоо нэмэх"
                  onClick={() => setQuantity((q) => Math.min(maxStock, q + 1))}
                  style={{ border: "none", background: "transparent", cursor: "pointer", padding: 4 }}
                >
                  <Plus size={15} />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                disabled={!product.inStock}
                className="ln-btn ln-btn-blue"
                style={{ flex: 1, minWidth: 200, padding: "14px 24px", fontSize: 14.5, opacity: product.inStock ? 1 : 0.55 }}
              >
                <ShoppingBag size={17} />
                {product.inStock ? `Сагсанд нэмэх · ${formatMnt(activePrice * quantity)}` : "Одоогоор дууссан"}
              </button>

              <button
                type="button"
                aria-label="Хадгалах"
                onClick={() => toggleWishlist(product.id, product.name)}
                className="ln-icon-btn ln-icon-btn-light"
                style={{ width: 46, height: 46 }}
              >
                <Heart size={18} fill={wishlisted ? "var(--electric-blue)" : "none"} color={wishlisted ? "var(--electric-blue)" : undefined} />
              </button>
            </div>

            {product.videoUrl && (
              <a
                href={product.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ln-btn ln-btn-light"
                style={{ alignSelf: "flex-start" }}
              >
                <PlayCircle size={17} color="var(--electric-blue)" /> Бүтээгдэхүүний видео үзэх
              </a>
            )}

            {/* Structured Technical Specs (only verified catalog specs) */}
            {product.specs.length > 0 && (
              <div className="ln-card" style={{ padding: 18 }}>
                <div className="ln-eyebrow" style={{ marginBottom: 12 }}>
                  ТЕХНИКИЙН ҮЗҮҮЛЭЛТ &amp; ОНЦЛОГ
                </div>
                <div style={{ display: "grid", gap: 8 }}>
                  {product.specs.map((spec, idx) => (
                    <div
                      key={`${spec.label}-${idx}`}
                      className="ln-tech"
                      style={{
                        display: "grid",
                        gridTemplateColumns: "minmax(120px, 0.42fr) minmax(0, 1fr)",
                        gap: 12,
                        padding: "9px 11px",
                        borderRadius: 10,
                        background: idx % 2 === 0 ? "var(--cool-white)" : "transparent",
                        fontSize: 13,
                      }}
                    >
                      <strong style={{ color: "var(--ink-dark)" }}>{spec.label}</strong>
                      <span style={{ color: "var(--ink-body)" }}>{spec.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Full Description when no bullet specs */}
            {product.specs.length === 0 && product.description && (
              <div className="ln-card" style={{ padding: 18 }}>
                <div className="ln-eyebrow" style={{ marginBottom: 8 }}>
                  ДЭЛГЭРЭНГҮЙ МЭДЭЭЛЭЛ
                </div>
                <p style={{ margin: 0, fontSize: 14, color: "var(--ink-body)", whiteSpace: "pre-line" }}>
                  {product.description}
                </p>
              </div>
            )}

            {/* Delivery & Payment Info */}
            <div style={{ display: "grid", gap: 10 }}>
              <div className="ln-card" style={{ padding: 15, display: "flex", gap: 12, alignItems: "flex-start" }}>
                <Truck size={18} color="var(--electric-blue)" style={{ flexShrink: 0, marginTop: 2 }} />
                <div style={{ fontSize: 13 }}>
                  <strong style={{ display: "block", marginBottom: 2 }}>24 цагийн хүргэлт</strong>
                  УБ төвийн бүс: <strong>8,000₮</strong> · Захын бүс: <strong>10,000₮</strong> · Орон
                  нутагт шуудангаар илгээнэ. Мишээл сити, HAITEKU K1 дэлгүүрээс үнэгүй авах боломжтой.
                </div>
              </div>

              <div className="ln-card" style={{ padding: 15, display: "flex", gap: 12, alignItems: "flex-start" }}>
                <ShieldCheck size={18} color="#15803d" style={{ flexShrink: 0, marginTop: 2 }} />
                <div style={{ fontSize: 13 }}>
                  <strong style={{ display: "block", marginBottom: 2 }}>Хуваан төлөлт &amp; Төлбөр</strong>
                  {STORE_CONFIG.paymentNote}
                </div>
              </div>

              <div
                style={{
                  padding: 13,
                  borderRadius: 14,
                  background: "var(--pure-white)",
                  border: "1px dashed rgba(17,19,22,0.18)",
                  display: "flex",
                  gap: 10,
                  fontSize: 12.5,
                  color: "var(--ink-muted)",
                }}
              >
                <Info size={16} color="var(--electric-blue)" style={{ flexShrink: 0, marginTop: 2 }} />
                <span>
                  Онлайн QPay болон хуваан төлөлтийн шууд холболт erxes админ тохиргооны дараа идэвхжинэ.
                  Лавлах утас: <strong>{STORE_CONFIG.phone}</strong>.
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <div style={{ marginTop: 72 }}>
            <div className="ln-section-head">
              <div>
                <div className="ln-eyebrow">RELATED TECHNOLOGY</div>
                <h2 className="ln-section-title">Төстэй бүтээгдэхүүнүүд</h2>
              </div>
              <Link href="/products" className="ln-link-more">
                Бүгдийг үзэх →
              </Link>
            </div>
            <div className="ln-grid-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} surface="light" />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Zoom Lightbox */}
      {zoomOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 130,
            background: "rgba(9, 12, 18, 0.86)",
            backdropFilter: "blur(8px)",
            display: "grid",
            placeItems: "center",
            padding: 24,
          }}
          onClick={() => setZoomOpen(false)}
        >
          <div
            style={{
              position: "relative",
              maxWidth: 860,
              width: "100%",
              maxHeight: "88vh",
              background: "#ffffff",
              borderRadius: 24,
              padding: 24,
              display: "grid",
              placeItems: "center",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="ln-icon-btn ln-icon-btn-light"
              aria-label="Хаах"
              onClick={() => setZoomOpen(false)}
              style={{ position: "absolute", top: 14, right: 14 }}
            >
              <X size={18} />
            </button>
            <img
              src={images[activeIdx] || product.thumbnail}
              alt={product.name}
              style={{ maxHeight: "76vh", width: "auto", objectFit: "contain" }}
            />
          </div>
        </div>
      )}
    </section>
  );
}
