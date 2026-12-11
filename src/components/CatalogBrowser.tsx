"use client";

import React, { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { CATALOG } from "@/lib/catalog";
import { ProductCard } from "./ProductCard";

type SortKey = "newest" | "price_asc" | "price_desc" | "discount";

export function CatalogBrowser() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Single source of truth from URL searchParams -> instant switching between any header menus
  const categoryId = Number(searchParams.get("category") || 0);
  const brandName = searchParams.get("brand") || "";
  const deviceModel = searchParams.get("device") || "";
  const deviceFamily = searchParams.get("family") || "";
  const saleOnly = searchParams.get("sale") === "1";
  const inStockOnly = searchParams.get("stock") === "1";
  const sortBy = (searchParams.get("sort") as SortKey) || "newest";
  const urlQuery = searchParams.get("q") || "";

  const [queryInput, setQueryInput] = useState(urlQuery);
  const [prevUrlQuery, setPrevUrlQuery] = useState(urlQuery);

  if (urlQuery !== prevUrlQuery) {
    setPrevUrlQuery(urlQuery);
    setQueryInput(urlQuery);
  }

  function updateParams(updates: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams.toString());
    for (const [k, v] of Object.entries(updates)) {
      if (v === null || v === "" || v === "0" || v === "all") {
        next.delete(k);
      } else {
        next.set(k, v);
      }
    }
    const qs = next.toString();
    router.replace(qs ? `/products?${qs}` : "/products", { scroll: false });
  }

  const allModels = useMemo(() => {
    const s = new Set<string>();
    for (const p of CATALOG.products) {
      for (const m of p.compatibleModels) s.add(m);
    }
    return Array.from(s).sort((a, b) => b.localeCompare(a));
  }, []);

  const filtered = useMemo(() => {
    const q = queryInput.trim().toLowerCase();
    const list = CATALOG.products.filter((p) => {
      if (categoryId > 0 && !p.categoryIds.includes(categoryId)) return false;
      if (brandName && p.brandName.toLowerCase() !== brandName.toLowerCase()) return false;
      if (deviceModel && !p.compatibleModels.includes(deviceModel)) return false;
      if (deviceFamily && !p.deviceFamilies.includes(deviceFamily)) return false;
      if (saleOnly && p.discountPercent <= 0) return false;
      if (inStockOnly && !p.inStock) return false;
      if (q) {
        const hay = `${p.name} ${p.sku} ${p.brandName} ${p.compatibleModels.join(" ")} ${p.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === "price_asc") return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === "price_desc") return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === "discount") return [...list].sort((a, b) => b.discountPercent - a.discountPercent);
    return [...list].sort((a, b) => b.id - a.id);
  }, [categoryId, brandName, deviceModel, deviceFamily, saleOnly, inStockOnly, queryInput, sortBy]);

  function resetFilters() {
    setQueryInput("");
    router.replace("/products", { scroll: false });
  }

  const hasActive =
    categoryId > 0 ||
    brandName !== "" ||
    deviceModel !== "" ||
    deviceFamily !== "" ||
    saleOnly ||
    inStockOnly ||
    queryInput.trim() !== "";

  return (
    <div>
      <div className="ln-card" style={{ marginBottom: 26, padding: 20 }}>
        {/* Row 1: Search, Stock, Sale, Sort */}
        <div className="ln-filter-top-row">
          <div style={{ position: "relative" }}>
            <Search
              size={16}
              color="var(--ink-muted)"
              style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)" }}
            />
            <input
              type="text"
              className="ln-input"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder="Нэр, брэнд, код, төхөөрөмжийн загвараар хайх..."
              style={{ paddingLeft: 40 }}
            />
          </div>

          <label
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 7,
              padding: "10px 13px",
              borderRadius: 12,
              background: inStockOnly ? "var(--ice-blue-soft)" : "var(--cool-white)",
              border: `1.5px solid ${inStockOnly ? "var(--electric-blue)" : "var(--border-light)"}`,
              fontSize: 12.5,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => updateParams({ stock: e.target.checked ? "1" : null })}
            />
            Зөвхөн бэлэн ({CATALOG.stats.inStockProducts})
          </label>

          <label
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 7,
              padding: "10px 13px",
              borderRadius: 12,
              background: saleOnly ? "var(--ice-blue-soft)" : "var(--cool-white)",
              border: `1.5px solid ${saleOnly ? "var(--electric-blue)" : "var(--border-light)"}`,
              fontSize: 12.5,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            <input
              type="checkbox"
              checked={saleOnly}
              onChange={(e) => updateParams({ sale: e.target.checked ? "1" : null })}
            />
            Хямдрал ({CATALOG.stats.saleProducts})
          </label>

          <select
            aria-label="Эрэмбэлэх"
            className="ln-input"
            value={sortBy}
            onChange={(e) => updateParams({ sort: e.target.value })}
            style={{ width: "auto", minWidth: 175 }}
          >
            <option value="newest">Шинэ нь эхэндээ</option>
            <option value="price_asc">Үнэ: Багаас их рүү</option>
            <option value="price_desc">Үнэ: Ихээс бага руу</option>
            <option value="discount">Хамгийн их хямдралтай</option>
          </select>
        </div>

        {/* Row 2: Brands */}
        <div style={{ marginTop: 14, display: "flex", flexWrap: "wrap", gap: 7, alignItems: "center" }}>
          <span className="ln-tech" style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11, fontWeight: 700, color: "var(--ink-muted)", marginRight: 4 }}>
            <SlidersHorizontal size={13} /> БРЭНД:
          </span>
          <button
            type="button"
            onClick={() => updateParams({ brand: null })}
            style={{
              padding: "6px 13px",
              borderRadius: 999,
              border: `1px solid ${brandName === "" ? "var(--electric-blue)" : "var(--border-light)"}`,
              background: brandName === "" ? "var(--electric-blue)" : "var(--cool-white)",
              color: brandName === "" ? "#ffffff" : "var(--ink-dark)",
              fontSize: 12,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Бүгд
          </button>
          {CATALOG.brands.map((b) => {
            const active = brandName.toLowerCase() === b.name.toLowerCase();
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => updateParams({ brand: active ? null : b.name, category: null })}
                style={{
                  padding: "6px 13px",
                  borderRadius: 999,
                  border: `1px solid ${active ? "var(--electric-blue)" : "var(--border-light)"}`,
                  background: active ? "var(--electric-blue)" : "var(--cool-white)",
                  color: active ? "#ffffff" : "var(--ink-dark)",
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                {b.name} ({b.count})
              </button>
            );
          })}
        </div>

        {/* Row 3: Categories */}
        <div style={{ marginTop: 12, display: "flex", flexWrap: "wrap", gap: 7 }}>
          <button
            type="button"
            onClick={() => updateParams({ category: null })}
            style={{
              padding: "6px 12px",
              borderRadius: 999,
              border: `1px solid ${categoryId === 0 ? "var(--graphite)" : "var(--border-light)"}`,
              background: categoryId === 0 ? "var(--graphite)" : "var(--pure-white)",
              color: categoryId === 0 ? "#ffffff" : "var(--ink-body)",
              fontSize: 12,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Бүх ангилал
          </button>
          {CATALOG.categories.map((cat) => {
            const active = categoryId === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => updateParams({ category: active ? null : String(cat.id), brand: null })}
                style={{
                  padding: "6px 12px",
                  borderRadius: 999,
                  border: `1px solid ${active ? "var(--graphite)" : "var(--border-light)"}`,
                  background: active ? "var(--graphite)" : "var(--pure-white)",
                  color: active ? "#ffffff" : "var(--ink-body)",
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {cat.name}
              </button>
            );
          })}
        </div>

        {/* Row 4: Device Model Compatibility Select */}
        <div
          style={{
            marginTop: 14,
            paddingTop: 14,
            borderTop: "1px dashed var(--border-light)",
            display: "flex",
            flexWrap: "wrap",
            gap: 10,
            alignItems: "center",
          }}
        >
          <span className="ln-tech" style={{ fontSize: 11, fontWeight: 700, color: "var(--ink-muted)" }}>
            ТӨХӨӨРӨМЖИЙН НИЙЦЭЛ:
          </span>
          <select
            aria-label="Төхөөрөмжийн загвараар шүүх"
            className="ln-input"
            value={deviceModel}
            onChange={(e) => updateParams({ device: e.target.value || null, family: null })}
            style={{ width: "auto", minWidth: 220, padding: "8px 12px", fontSize: 13 }}
          >
            <option value="">Бүх төхөөрөмж</option>
            {allModels.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>

          {deviceFamily && !deviceModel && (
            <span className="ln-pill" style={{ background: "var(--ice-blue)", color: "var(--electric-blue)" }}>
              Төрөл: {deviceFamily}
            </span>
          )}
        </div>
      </div>

      {/* Count & Reset */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, flexWrap: "wrap", gap: 10 }}>
        <div style={{ fontSize: 14, color: "var(--ink-muted)" }}>
          Нийт <strong style={{ color: "var(--ink-dark)" }}>{filtered.length}</strong> бүтээгдэхүүн
          {brandName ? ` · ${brandName}` : ""}
          {deviceModel ? ` · ${deviceModel}` : ""}
        </div>
        {hasActive && (
          <button type="button" onClick={resetFilters} className="ln-btn ln-btn-light ln-btn-sm">
            <RotateCcw size={13} /> Шүүлтүүр цэвэрлэх
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="ln-card" style={{ textAlign: "center", padding: "54px 20px" }}>
          <h3 className="ln-display" style={{ fontSize: 24, margin: "0 0 8px" }}>
            Тохирох бүтээгдэхүүн олдсонгүй
          </h3>
          <p style={{ color: "var(--ink-muted)", margin: "0 0 20px", fontSize: 14 }}>
            Шүүлтүүр эсвэл хайлтын үгээ өөрчилж дахин шалгана уу.
          </p>
          <button type="button" onClick={resetFilters} className="ln-btn ln-btn-blue">
            Бүх бүтээгдэхүүн үзэх
          </button>
        </div>
      ) : (
        <div className="ln-grid-4">
          {filtered.map((prod) => (
            <ProductCard key={prod.id} product={prod} surface="light" />
          ))}
        </div>
      )}
    </div>
  );
}
