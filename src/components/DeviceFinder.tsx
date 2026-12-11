"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Headphones, Laptop, Smartphone, Tablet, Watch } from "lucide-react";
import { CATALOG, getDeviceModelsByFamily } from "@/lib/catalog";
import { ProductCard } from "./ProductCard";

const DEVICE_TABS = [
  { key: "iPhone", label: "iPhone", icon: Smartphone },
  { key: "iPad", label: "iPad", icon: Tablet },
  { key: "AirPods", label: "AirPods", icon: Headphones },
  { key: "Apple Watch", label: "Apple Watch", icon: Watch },
  { key: "Mac", label: "Mac", icon: Laptop },
];

export function DeviceFinder() {
  const modelsByFamily = useMemo(() => getDeviceModelsByFamily(), []);
  const [activeFamily, setActiveFamily] = useState<string>("iPhone");
  const [activeModel, setActiveModel] = useState<string>("");

  const familyModels = modelsByFamily[activeFamily] || [];

  const matchedProducts = useMemo(() => {
    return CATALOG.products
      .filter((p) => {
        if (!p.inStock) return false;
        if (activeModel) {
          return p.compatibleModels.includes(activeModel);
        }
        return p.deviceFamilies.includes(activeFamily);
      })
      .slice(0, 4);
  }, [activeFamily, activeModel]);

  const totalMatches = useMemo(() => {
    return CATALOG.products.filter((p) => {
      if (!p.inStock) return false;
      if (activeModel) return p.compatibleModels.includes(activeModel);
      return p.deviceFamilies.includes(activeFamily);
    }).length;
  }, [activeFamily, activeModel]);

  return (
    <section id="device-finder" className="ln-section ln-bg-white" style={{ borderBottom: "1px solid var(--border-light)" }}>
      <div className="ln-container">
        <div className="ln-section-head">
          <div>
            <div className="ln-eyebrow">SMART PRODUCT DISCOVERY · SELECT YOUR DEVICE</div>
            <h2 className="ln-section-title">Төхөөрөмжөөрөө тохирох хэрэгслээ олох</h2>
            <p className="ln-section-sub">
              Зөвхөн бүтээгдэхүүний албан ёсны бүртгэлд баталгаажсан загварын нийцлээр шүүнэ.
            </p>
          </div>
          <Link
            href={
              activeModel
                ? `/products?device=${encodeURIComponent(activeModel)}`
                : `/products?family=${encodeURIComponent(activeFamily)}`
            }
            className="ln-link-more"
          >
            Тохирох бүх {totalMatches} бүтээгдэхүүн үзэх <ArrowRight size={15} />
          </Link>
        </div>

        {/* Step 1: Device Family Selector */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 10,
            marginBottom: 16,
          }}
        >
          {DEVICE_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeFamily === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setActiveFamily(tab.key);
                  setActiveModel("");
                }}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 9,
                  padding: "11px 18px",
                  borderRadius: 14,
                  border: `1.5px solid ${active ? "var(--electric-blue)" : "var(--border-light)"}`,
                  background: active ? "var(--graphite)" : "var(--cool-white)",
                  color: active ? "#ffffff" : "var(--ink-dark)",
                  fontSize: 13.5,
                  fontWeight: 700,
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                }}
              >
                <Icon size={16} color={active ? "#60a5fa" : "var(--ink-muted)"} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Step 2: Exact Verified Models */}
        {familyModels.length > 0 && (
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 8,
              padding: "14px 16px",
              borderRadius: 16,
              background: "var(--cool-white)",
              border: "1px solid var(--border-light)",
              marginBottom: 26,
              alignItems: "center",
            }}
          >
            <span className="ln-tech" style={{ fontSize: 11, fontWeight: 700, color: "var(--ink-muted)", marginRight: 4 }}>
              ЗАГВАР СОНГОХ:
            </span>
            <button
              type="button"
              onClick={() => setActiveModel("")}
              style={{
                padding: "6px 12px",
                borderRadius: 999,
                border: `1px solid ${activeModel === "" ? "var(--electric-blue)" : "var(--border-light)"}`,
                background: activeModel === "" ? "var(--electric-blue)" : "var(--pure-white)",
                color: activeModel === "" ? "#ffffff" : "var(--ink-dark)",
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Бүх {activeFamily}
            </button>
            {familyModels.map((model) => {
              const active = activeModel === model;
              return (
                <button
                  key={model}
                  type="button"
                  onClick={() => setActiveModel(active ? "" : model)}
                  style={{
                    padding: "6px 12px",
                    borderRadius: 999,
                    border: `1px solid ${active ? "var(--electric-blue)" : "var(--border-light)"}`,
                    background: active ? "var(--electric-blue)" : "var(--pure-white)",
                    color: active ? "#ffffff" : "var(--ink-dark)",
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  {model}
                </button>
              );
            })}
          </div>
        )}

        {/* Compatible Products Preview */}
        {matchedProducts.length === 0 ? (
          <div className="ln-card" style={{ textAlign: "center", padding: "36px 20px", color: "var(--ink-muted)" }}>
            Энэ төхөөрөмжид одоогоор бэлэн бүтээгдэхүүн бүртгэгдээгүй байна.
          </div>
        ) : (
          <div className="ln-grid-4">
            {matchedProducts.map((prod) => (
              <ProductCard key={prod.id} product={prod} surface="light" />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
