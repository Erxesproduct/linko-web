import React from "react";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { CATEGORY_IDS } from "@/lib/catalog";
import { STORE_CONFIG } from "@/lib/store-config";

export function Footer() {
  return (
    <footer className="ln-footer">
      <div className="ln-container">
        <div className="ln-footer-grid">
          {/* Brand Column */}
          <div>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
              <span className="ln-brand-mark" style={{ width: 38, height: 38, fontSize: 19 }}>
                L
              </span>
              <div>
                <div className="ln-display" style={{ fontSize: 24, fontWeight: 700, letterSpacing: "0.14em", color: "#ffffff", lineHeight: 1 }}>
                  {STORE_CONFIG.brandName}
                </div>
                <div style={{ fontSize: 9.5, letterSpacing: "0.22em", color: "var(--titanium)", marginTop: 3 }}>
                  TECHNOLOGY, BEAUTIFULLY CONNECTED
                </div>
              </div>
            </div>

            <p style={{ margin: "18px 0 20px", fontSize: 13.5, lineHeight: 1.7, maxWidth: 330 }}>
              MOMAX, ESR, Apple accessories, LDNIO, Energizer болон VONIKO-ийн ухаалаг технологи,
              цэнэглэлт ба хамгаалалтын шийдлүүдийг нэг дор нэгтгэсэн албан ёсны дэлгүүр.
            </p>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              <a
                href={STORE_CONFIG.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="ln-btn ln-btn-glass ln-btn-sm"
              >
                Facebook
              </a>
              <a
                href={STORE_CONFIG.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="ln-btn ln-btn-glass ln-btn-sm"
              >
                Instagram
              </a>
              <a
                href={STORE_CONFIG.social.esrInstagram}
                target="_blank"
                rel="noopener noreferrer"
                className="ln-btn ln-btn-glass ln-btn-sm"
              >
                ESR Mongolia
              </a>
            </div>
          </div>

          {/* Categories & Brands */}
          <div>
            <div className="ln-eyebrow" style={{ marginBottom: 16 }}>
              АНГИЛАЛ &amp; БРЭНД
            </div>
            <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 10 }}>
              <li>
                <Link href="/products?brand=MOMAX" className="ln-footer-link">
                  MOMAX — Ухаалаг хэрэгсэл &amp; Qi2
                </Link>
              </li>
              <li>
                <Link href="/products?brand=ESR" className="ln-footer-link">
                  ESR — iPhone / iPad хамгаалалт
                </Link>
              </li>
              <li>
                <Link href={`/products?category=${CATEGORY_IDS.APPLE}`} className="ln-footer-link">
                  Apple &amp; Тохирох дагалдах
                </Link>
              </li>
              <li>
                <Link href={`/products?category=${CATEGORY_IDS.POWER_BANKS}`} className="ln-footer-link">
                  Повер банк &amp; Цэнэглэгч
                </Link>
              </li>
              <li>
                <Link href={`/products?category=${CATEGORY_IDS.EARPHONES}`} className="ln-footer-link">
                  Чихэвч &amp; Өсгөгч
                </Link>
              </li>
              <li>
                <Link href={`/products?category=${CATEGORY_IDS.GIFT_BUNDLES}`} className="ln-footer-link">
                  Бэлгийн багцууд
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <div className="ln-eyebrow" style={{ marginBottom: 16 }}>
              ҮЙЛЧИЛГЭЭ
            </div>
            <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 10 }}>
              <li>
                <Link href="/delivery" className="ln-footer-link">
                  Хүргэлт ба тариф (8,000₮ / 10,000₮)
                </Link>
              </li>
              <li>
                <Link href="/delivery#payment" className="ln-footer-link">
                  Төлбөрийн нөхцөл (OmniWay · StorePay · PocketZero)
                </Link>
              </li>
              <li>
                <Link href="/journal" className="ln-footer-link">
                  Технологийн нийтлэл &amp; Видео
                </Link>
              </li>
              <li>
                <Link href="/orders" className="ln-footer-link">
                  Миний захиалга &amp; Баримт
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="ln-footer-link">
                  Хадгалсан бараанууд
                </Link>
              </li>
              <li>
                <Link href="/brands" className="ln-footer-link">
                  Бүх брэндүүд
                </Link>
              </li>
            </ul>
          </div>

          {/* Showroom & Contact */}
          <div>
            <div className="ln-eyebrow" style={{ marginBottom: 16 }}>
              ДЭЛГҮҮР &amp; ХОЛБОО БАРИХ
            </div>
            <div style={{ display: "grid", gap: 12, fontSize: 13.5 }}>
              <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                <MapPin size={16} color="#60a5fa" style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <strong style={{ display: "block", color: "#ffffff" }}>
                    {STORE_CONFIG.storeLocation.address}
                  </strong>
                  <span>{STORE_CONFIG.storeLocation.city}</span>
                </div>
              </div>
              <a
                href={`tel:${STORE_CONFIG.phone}`}
                style={{ display: "flex", gap: 10, alignItems: "center", color: "#ffffff", fontWeight: 700 }}
              >
                <Phone size={15} color="#60a5fa" />
                {STORE_CONFIG.phone} · {STORE_CONFIG.altPhone}
              </a>
              <a
                href={`mailto:${STORE_CONFIG.email}`}
                style={{ display: "flex", gap: 10, alignItems: "center" }}
              >
                <Mail size={15} color="#60a5fa" />
                {STORE_CONFIG.email}
              </a>
              <div
                style={{
                  marginTop: 4,
                  padding: "12px 14px",
                  borderRadius: 14,
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid var(--border-dark)",
                  fontSize: 12.5,
                  lineHeight: 1.55,
                }}
              >
                <strong style={{ color: "#ffffff", display: "block", marginBottom: 2 }}>
                  24 цагийн хүргэлт
                </strong>
                УБ төв: 8,000₮ · УБ зах: 10,000₮ · Орон нутаг: Шуудангаар илгээнэ.
              </div>
            </div>
          </div>
        </div>

        <div
          style={{
            marginTop: 48,
            paddingTop: 22,
            borderTop: "1px solid var(--border-dark)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 12,
            fontSize: 12.5,
          }}
        >
          <div>© {new Date().getFullYear()} LINKO.MN · Бүх эрх хуулиар хамгаалагдсан.</div>
          <div className="ln-display" style={{ fontSize: 13.5, color: "#ffffff", letterSpacing: "0.08em" }}>
            LINKO — TECHNOLOGY, BEAUTIFULLY CONNECTED.
          </div>
        </div>
      </div>
    </footer>
  );
}
