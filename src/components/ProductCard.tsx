"use client";

import React from "react";
import Link from "next/link";
import { Heart, ShoppingBag } from "lucide-react";
import type { Product } from "@/lib/types";
import { formatMnt } from "@/lib/store-config";
import { useStore } from "@/lib/store-context";

interface ProductCardProps {
  product: Product;
  surface?: "light" | "dark";
}

export function ProductCard({ product, surface = "light" }: ProductCardProps) {
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const isDark = surface === "dark";
  const wishlisted = isWishlisted(product.id);
  const hoverImage = product.images.length > 1 ? product.images[1] : null;
  const availableVariant = product.variants.find((v) => v.inStock);

  function handleQuickAdd(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!product.inStock) return;
    addToCart(product, 1, availableVariant);
  }

  return (
    <article className="ln-product-card" data-surface={surface}>
      <div className="ln-product-media">
        <Link
          href={`/products/${product.id}`}
          style={{ display: "block", width: "100%", height: "100%", position: "relative" }}
        >
          <img
            src={product.thumbnail}
            alt={product.name}
            loading="lazy"
            className={`ln-product-img ${hoverImage ? "ln-product-img-has-hover" : ""}`}
          />
          {hoverImage && (
            <img
              src={hoverImage}
              alt={`${product.name} — нэмэлт өнцөг`}
              loading="lazy"
              className="ln-product-img-hover"
            />
          )}
        </Link>

        {/* Top-left badges */}
        <div
          style={{
            position: "absolute",
            top: 10,
            left: 10,
            display: "flex",
            flexDirection: "column",
            gap: 5,
            zIndex: 3,
          }}
        >
          {product.discountPercent > 0 && (
            <span className="ln-pill" style={{ background: "var(--electric-blue)", color: "#ffffff" }}>
              -{product.discountPercent}%
            </span>
          )}
          {!product.inStock && (
            <span className="ln-pill" style={{ background: "rgba(17,19,22,0.82)", color: "#ffffff" }}>
              ДУУССАН
            </span>
          )}
        </div>

        {/* Wishlist button */}
        <button
          type="button"
          aria-label={wishlisted ? "Хадгалсан жагсаалтаас хасах" : "Хадгалах"}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(product.id, product.name);
          }}
          style={{
            position: "absolute",
            top: 10,
            right: 10,
            width: 33,
            height: 33,
            borderRadius: "50%",
            border: "1px solid rgba(17,19,22,0.1)",
            background: wishlisted ? "var(--electric-blue)" : "rgba(255,255,255,0.92)",
            color: wishlisted ? "#ffffff" : "var(--ink-dark)",
            display: "grid",
            placeItems: "center",
            cursor: "pointer",
            zIndex: 3,
          }}
        >
          <Heart size={14} fill={wishlisted ? "currentColor" : "none"} />
        </button>
      </div>

      <div className="ln-card-body">
        <div
          className="ln-tech"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 8,
            fontSize: 10.5,
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: isDark ? "#93c5fd" : "var(--electric-blue)",
          }}
        >
          <span>{product.brandName}</span>
          <span
            style={{
              fontSize: 10.5,
              fontWeight: 600,
              color: product.inStock
                ? isDark
                  ? "#86efac"
                  : "#15803d"
                : isDark
                  ? "#fca5a5"
                  : "#b91c1c",
              textTransform: "none",
              letterSpacing: 0,
            }}
          >
            {product.inStock ? `Бэлэн (${product.stock})` : "Дууссан"}
          </span>
        </div>

        <Link
          href={`/products/${product.id}`}
          style={{
            fontSize: 14,
            fontWeight: 600,
            lineHeight: 1.38,
            color: isDark ? "#ffffff" : "var(--ink-dark)",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
            minHeight: "2.75em",
          }}
        >
          {product.name}
        </Link>

        {product.compatibleModels.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
            {product.compatibleModels.slice(0, 2).map((model) => (
              <span
                key={model}
                className="ln-tech"
                style={{
                  fontSize: 10.5,
                  fontWeight: 600,
                  padding: "2px 7px",
                  borderRadius: 6,
                  background: isDark ? "rgba(255,255,255,0.08)" : "var(--cool-white)",
                  color: isDark ? "var(--titanium)" : "var(--ink-body)",
                  border: isDark ? "1px solid var(--border-dark)" : "1px solid var(--border-light)",
                }}
              >
                {model}
              </span>
            ))}
          </div>
        )}

        <div
          style={{
            marginTop: "auto",
            paddingTop: 12,
            borderTop: isDark ? "1px solid var(--border-dark)" : "1px solid var(--border-light)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            gap: 8,
          }}
        >
          <div style={{ fontVariantNumeric: "tabular-nums" }}>
            <div
              style={{
                fontSize: 16.5,
                fontWeight: 800,
                color: isDark ? "#ffffff" : "var(--ink-dark)",
                lineHeight: 1.1,
              }}
            >
              {formatMnt(product.price)}
            </div>
            {product.compareAtPrice && (
              <div
                style={{
                  fontSize: 11.5,
                  color: isDark ? "var(--titanium-dim)" : "var(--ink-muted)",
                  textDecoration: "line-through",
                  marginTop: 2,
                }}
              >
                {formatMnt(product.compareAtPrice)}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={!product.inStock}
            aria-label="Сагсанд нэмэх"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "8px 13px",
              borderRadius: 999,
              border: "none",
              background: product.inStock
                ? isDark
                  ? "var(--electric-blue)"
                  : "var(--graphite)"
                : "rgba(123,130,142,0.25)",
              color: "#ffffff",
              fontSize: 12,
              fontWeight: 700,
              cursor: product.inStock ? "pointer" : "not-allowed",
            }}
          >
            <ShoppingBag size={13} />
            <span>{product.inStock ? "Сагслах" : "Дууссан"}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
