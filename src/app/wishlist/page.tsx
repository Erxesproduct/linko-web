"use client";

import React from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { CATALOG } from "@/lib/catalog";
import { useStore } from "@/lib/store-context";
import { ProductCard } from "@/components/ProductCard";

export default function WishlistPage() {
  const { wishlist } = useStore();
  const saved = CATALOG.products.filter((p) => wishlist.includes(p.id));

  return (
    <section className="ln-section-tight">
      <div className="ln-container">
        <div className="ln-section-head">
          <div>
            <div className="ln-eyebrow">SAVED ITEMS · ХАДГАЛСАН БАРАА</div>
            <h1 className="ln-section-title">Хадгалсан бүтээгдэхүүн ({saved.length})</h1>
          </div>
          <Link href="/products" className="ln-link-more">Бүх бүтээгдэхүүн →</Link>
        </div>

        {saved.length === 0 ? (
          <div className="ln-card" style={{ textAlign: "center", padding: "58px 20px" }}>
            <Heart size={42} color="var(--electric-blue)" style={{ margin: "0 auto 12px" }} />
            <h2 className="ln-display" style={{ margin: "0 0 8px", fontSize: 24 }}>Хадгалсан бараа алга</h2>
            <p style={{ margin: "0 0 20px", color: "var(--ink-muted)" }}>
              Таалагдсан технологийн хэрэгсэл дээрх зүрхэн дээр дарж хадгалаарай.
            </p>
            <Link href="/products" className="ln-btn ln-btn-blue">Бүтээгдэхүүн үзэх</Link>
          </div>
        ) : (
          <div className="ln-grid-4">
            {saved.map((p) => (
              <ProductCard key={p.id} product={p} surface="light" />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
