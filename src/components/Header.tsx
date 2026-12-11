"use client";

import React, { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  ChevronDown,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { CATALOG, CATEGORY_IDS } from "@/lib/catalog";
import { STORE_CONFIG } from "@/lib/store-config";
import { useStore } from "@/lib/store-context";

interface NavItem {
  label: string;
  href: string;
  hasMega?: boolean;
  isSale?: boolean;
  match?: {
    path?: string;
    category?: string;
    brand?: string;
    sale?: string;
    sort?: string;
  };
}

const DESKTOP_NAV: NavItem[] = [
  { label: "БҮТЭЭГДЭХҮҮН", href: "/products", hasMega: true, match: { path: "/products" } },
  { label: "БРЭНДҮҮД", href: "/brands", match: { path: "/brands" } },
  { label: "APPLE ACCESSORIES", href: `/products?category=${CATEGORY_IDS.APPLE}`, match: { category: String(CATEGORY_IDS.APPLE) } },
  { label: "MOMAX", href: "/products?brand=MOMAX", match: { brand: "MOMAX" } },
  { label: "ESR", href: "/products?brand=ESR", match: { brand: "ESR" } },
  { label: "ШИНЭ БАРАА", href: "/products?sort=newest", match: { sort: "newest" } },
  { label: "ХЯМДРАЛ", href: "/products?sale=1", isSale: true, match: { sale: "1" } },
];

function isNavActive(
  item: NavItem,
  pathname: string,
  searchParams: ReturnType<typeof useSearchParams>
): boolean {
  if (!item.match) return false;
  if (item.match.path === "/brands") return pathname === "/brands";
  if (item.match.path === "/products") {
    return (
      pathname === "/products" &&
      !searchParams.get("category") &&
      !searchParams.get("brand") &&
      !searchParams.get("sale") &&
      searchParams.get("sort") !== "newest"
    );
  }
  if (pathname !== "/products") return false;
  if (item.match.category) return searchParams.get("category") === item.match.category;
  if (item.match.brand) return searchParams.get("brand")?.toUpperCase() === item.match.brand.toUpperCase();
  if (item.match.sale) return searchParams.get("sale") === item.match.sale;
  if (item.match.sort) return searchParams.get("sort") === item.match.sort;
  return false;
}

function DesktopNavLinks({
  megaOpen,
  onTriggerEnter,
  onTriggerToggle,
  onCloseImmediate,
}: {
  megaOpen: boolean;
  onTriggerEnter: () => void;
  onTriggerToggle: () => void;
  onCloseImmediate: () => void;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  return (
    <nav className="ln-nav" aria-label="Үндсэн цэс">
      {DESKTOP_NAV.map((item) => {
        const active = isNavActive(item, pathname, searchParams);
        if (item.hasMega) {
          return (
            <div key={item.label} className="ln-nav-item" onMouseEnter={onTriggerEnter}>
              <button
                type="button"
                aria-expanded={megaOpen}
                aria-haspopup="menu"
                className="ln-nav-link"
                data-active={megaOpen || active ? "true" : "false"}
                onClick={onTriggerToggle}
                style={{ border: "none", background: "transparent", cursor: "pointer" }}
              >
                <span>{item.label}</span>
                <ChevronDown
                  size={12}
                  style={{
                    transform: megaOpen ? "rotate(180deg)" : "none",
                    transition: "transform 0.2s ease",
                  }}
                />
              </button>
            </div>
          );
        }
        return (
          <Link
            key={item.label}
            href={item.href}
            className={`ln-nav-link ${item.isSale ? "ln-nav-link-sale" : ""}`}
            data-active={active ? "true" : "false"}
            onClick={onCloseImmediate}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function Header() {
  const { cartCount, wishlist, orders, openCart, openSearch } = useStore();
  const [megaOpen, setMegaOpen] = useState(false);
  const [megaPinned, setMegaPinned] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const shellRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const openMegaHover = useCallback(() => {
    clearCloseTimer();
    setMegaOpen(true);
  }, [clearCloseTimer]);

  const scheduleCloseHover = useCallback(() => {
    if (megaPinned) return;
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      setMegaOpen(false);
    }, 280);
  }, [clearCloseTimer, megaPinned]);

  const closeImmediate = useCallback(() => {
    clearCloseTimer();
    setMegaOpen(false);
    setMegaPinned(false);
  }, [clearCloseTimer]);

  const toggleMegaClick = useCallback(() => {
    clearCloseTimer();
    setMegaOpen((prev) => {
      if (prev && megaPinned) {
        setMegaPinned(false);
        return false;
      }
      setMegaPinned(true);
      return true;
    });
  }, [clearCloseTimer, megaPinned]);

  useEffect(() => {
    if (!megaOpen) return;
    function handleOutside(e: MouseEvent) {
      if (shellRef.current && !shellRef.current.contains(e.target as Node)) {
        closeImmediate();
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") closeImmediate();
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [megaOpen, closeImmediate]);

  useEffect(() => () => clearCloseTimer(), [clearCloseTimer]);

  return (
    <>
      <header className="ln-header-wrap">
        <div
          ref={shellRef}
          className="ln-header-shell"
          onMouseEnter={clearCloseTimer}
          onMouseLeave={scheduleCloseHover}
        >
          {/* Left: Mobile Trigger + LINKO Wordmark */}
          <div className="ln-header-left">
            <button
              type="button"
              className="ln-icon-btn ln-mobile-trigger"
              aria-label="Цэс нээх"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={17} />
            </button>

            <Link href="/" className="ln-brand" onClick={closeImmediate}>
              <span className="ln-brand-mark" aria-hidden="true">
                L
              </span>
              <span style={{ display: "flex", flexDirection: "column" }}>
                <span className="ln-brand-title">{STORE_CONFIG.brandName}</span>
                <span className="ln-brand-sub">SMART TECH STORE</span>
              </span>
            </Link>
          </div>

          {/* Center: Precision Horizontal Nav */}
          <Suspense
            fallback={
              <nav className="ln-nav" aria-label="Үндсэн цэс">
                {DESKTOP_NAV.map((item) => (
                  <Link key={item.label} href={item.href} className="ln-nav-link">
                    {item.label}
                  </Link>
                ))}
              </nav>
            }
          >
            <DesktopNavLinks
              megaOpen={megaOpen}
              onTriggerEnter={openMegaHover}
              onTriggerToggle={toggleMegaClick}
              onCloseImmediate={closeImmediate}
            />
          </Suspense>

          {/* Right: Search, Wishlist, Account, Bag */}
          <div className="ln-nav-actions">
            <button
              type="button"
              className="ln-icon-btn"
              aria-label="Хайлт"
              onClick={() => {
                closeImmediate();
                openSearch();
              }}
            >
              <Search size={16} />
            </button>

            <Link href="/wishlist" className="ln-icon-btn" aria-label="Хадгалсан" onClick={closeImmediate}>
              <Heart size={16} />
              {wishlist.length > 0 && <span className="ln-badge-count">{wishlist.length}</span>}
            </Link>

            <Link href="/orders" className="ln-icon-btn" aria-label="Миний захиалгууд" onClick={closeImmediate}>
              <User size={16} />
              {orders.length > 0 && (
                <span className="ln-badge-count" style={{ background: "#ffffff", color: "var(--graphite)" }}>
                  {orders.length}
                </span>
              )}
            </Link>

            <button
              type="button"
              className="ln-icon-btn"
              aria-label="Сагс"
              onClick={() => {
                closeImmediate();
                openCart();
              }}
              style={{
                background: cartCount > 0 ? "var(--electric-blue)" : undefined,
                borderColor: cartCount > 0 ? "var(--electric-blue)" : undefined,
              }}
            >
              <ShoppingBag size={16} />
              {cartCount > 0 && <span className="ln-badge-count">{cartCount}</span>}
            </button>
          </div>

          {/* Structured Tech Mega Menu with Zero-Gap Hover Bridge */}
          {megaOpen && (
            <div
              className="ln-mega-bridge"
              onMouseEnter={clearCloseTimer}
              onMouseLeave={scheduleCloseHover}
            >
              <div className="ln-mega-panel">
                <div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: 14,
                    }}
                  >
                    <span className="ln-eyebrow">АНГИЛАЛ ({CATALOG.categories.length})</span>
                    <Link
                      href="/products"
                      onClick={closeImmediate}
                      style={{ fontSize: 12, fontWeight: 700, color: "#93c5fd" }}
                    >
                      Бүх {CATALOG.products.length} бүтээгдэхүүн →
                    </Link>
                  </div>

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                      gap: 8,
                    }}
                  >
                    {CATALOG.categories.map((cat) => (
                      <Link
                        key={cat.id}
                        href={`/products?category=${cat.id}`}
                        onClick={closeImmediate}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                          padding: "9px 11px",
                          borderRadius: 12,
                          background: "rgba(255,255,255,0.05)",
                          border: "1px solid rgba(191,196,203,0.14)",
                        }}
                      >
                        {cat.image ? (
                          <img
                            src={cat.image}
                            alt={cat.name}
                            style={{
                              width: 34,
                              height: 34,
                              borderRadius: 8,
                              objectFit: "contain",
                              background: "#ffffff",
                              padding: 3,
                              flexShrink: 0,
                            }}
                          />
                        ) : (
                          <span
                            style={{
                              width: 34,
                              height: 34,
                              borderRadius: 8,
                              background: "rgba(52,120,246,0.22)",
                              display: "grid",
                              placeItems: "center",
                              fontSize: 11,
                              fontWeight: 800,
                              color: "var(--ice-blue)",
                              flexShrink: 0,
                            }}
                          >
                            {cat.count}
                          </span>
                        )}
                        <div style={{ minWidth: 0 }}>
                          <div
                            style={{
                              fontSize: 13,
                              fontWeight: 700,
                              color: "#ffffff",
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                            }}
                          >
                            {cat.name}
                          </div>
                          <div style={{ fontSize: 11, color: "var(--titanium)" }}>{cat.count} бараа</div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  <div>
                    <div className="ln-eyebrow" style={{ marginBottom: 12 }}>
                      АЛБАН ЁСНЫ БРЭНДҮҮД
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 8 }}>
                      {CATALOG.brands.map((b) => (
                        <Link
                          key={b.id}
                          href={`/products?brand=${encodeURIComponent(b.name)}`}
                          onClick={closeImmediate}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            padding: "10px 12px",
                            borderRadius: 12,
                            background: "rgba(255,255,255,0.06)",
                            border: "1px solid rgba(191,196,203,0.16)",
                            fontSize: 13,
                            fontWeight: 700,
                            color: "#ffffff",
                          }}
                        >
                          <span>{b.name}</span>
                          <span style={{ fontSize: 11, color: "#93c5fd" }}>{b.count}</span>
                        </Link>
                      ))}
                    </div>
                  </div>

                  <div
                    style={{
                      marginTop: "auto",
                      padding: 16,
                      borderRadius: 16,
                      background: "linear-gradient(135deg, rgba(52,120,246,0.22) 0%, rgba(17,19,22,0.7) 100%)",
                      border: "1px solid rgba(52,120,246,0.35)",
                    }}
                  >
                    <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.14em", color: "var(--ice-blue)" }}>
                      DEVICE FINDER
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 700, margin: "4px 0 10px" }}>
                      Төхөөрөмжийн загвараар тохирох хэрэгслээ олох
                    </div>
                    <Link
                      href="/#device-finder"
                      onClick={closeImmediate}
                      className="ln-btn ln-btn-blue ln-btn-sm"
                    >
                      Төхөөрөмж сонгох →
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 100,
            background: "rgba(9, 12, 18, 0.65)",
            backdropFilter: "blur(8px)",
            display: "flex",
          }}
          onClick={() => setMobileOpen(false)}
        >
          <div
            style={{
              width: "min(340px, 88vw)",
              height: "100%",
              background: "var(--graphite)",
              color: "#ffffff",
              borderRight: "1px solid var(--border-dark)",
              padding: "20px 20px 28px",
              display: "flex",
              flexDirection: "column",
              overflowY: "auto",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                paddingBottom: 16,
                borderBottom: "1px solid var(--border-dark)",
              }}
            >
              <div className="ln-brand">
                <span className="ln-brand-mark">L</span>
                <span className="ln-brand-title">{STORE_CONFIG.brandName}</span>
              </div>
              <button
                type="button"
                className="ln-icon-btn"
                aria-label="Цэс хаах"
                onClick={() => setMobileOpen(false)}
              >
                <X size={17} />
              </button>
            </div>

            <div style={{ display: "grid", gap: 6, marginTop: 18 }}>
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                style={{
                  padding: "12px 14px",
                  borderRadius: 12,
                  fontSize: 13.5,
                  fontWeight: 700,
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid var(--border-dark)",
                }}
              >
                НҮҮР
              </Link>
              {DESKTOP_NAV.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  style={{
                    padding: "12px 14px",
                    borderRadius: 12,
                    fontSize: 13.5,
                    fontWeight: 700,
                    background: item.isSale ? "rgba(52,120,246,0.22)" : "rgba(255,255,255,0.06)",
                    border: `1px solid ${item.isSale ? "rgba(52,120,246,0.45)" : "var(--border-dark)"}`,
                  }}
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <div
              style={{
                marginTop: 22,
                paddingTop: 16,
                borderTop: "1px solid var(--border-dark)",
                display: "grid",
                gap: 8,
                fontSize: 13.5,
              }}
            >
              <Link href="/journal" onClick={() => setMobileOpen(false)} style={{ padding: "6px 2px", color: "var(--titanium)" }}>
                Технологийн нийтлэл &amp; Видео
              </Link>
              <Link href="/delivery" onClick={() => setMobileOpen(false)} style={{ padding: "6px 2px", color: "var(--titanium)" }}>
                Хүргэлт &amp; Төлбөрийн нөхцөл
              </Link>
              <Link href="/orders" onClick={() => setMobileOpen(false)} style={{ padding: "6px 2px", color: "var(--titanium)" }}>
                Миний захиалгууд ({orders.length})
              </Link>
            </div>

            <div style={{ marginTop: "auto", paddingTop: 18, fontSize: 12, color: "var(--titanium)" }}>
              <div style={{ fontWeight: 700, color: "#ffffff" }}>{STORE_CONFIG.storeLocation.address}</div>
              <div>Утас: {STORE_CONFIG.phone}</div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
