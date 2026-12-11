import React from "react";
import Link from "next/link";
import { ExternalLink, PlayCircle } from "lucide-react";
import { getAllArticles, getAllVideos } from "@/lib/catalog";

export const metadata = {
  title: "Технологийн нийтлэл & Видео | LINKO.MN",
  description: "iPad 2025, ESR хамгаалалт болон MOMAX, ESR бүтээгдэхүүний албан ёсны танилцуулга видеонууд.",
};

export default function JournalPage() {
  const articles = getAllArticles();
  const videos = getAllVideos();

  return (
    <section className="ln-section-tight">
      <div className="ln-container">
        <div className="ln-section-head">
          <div>
            <div className="ln-eyebrow">TECHNOLOGY JOURNAL · НИЙТЛЭЛ &amp; ВИДЕО</div>
            <h1 className="ln-section-title">Технологийн гарын авлага &amp; туршилтууд</h1>
          </div>
          <Link href="/products" className="ln-btn ln-btn-blue">Бүтээгдэхүүн үзэх</Link>
        </div>

        {/* Articles */}
        <div style={{ display: "grid", gap: 22, marginBottom: 52 }}>
          {articles.map((art) => (
            <article key={art.id} id={`article-${art.id}`} className="ln-card">
              <div className={art.image ? "ln-article-grid" : undefined}>
                {art.image && (
                  <div style={{ borderRadius: 16, overflow: "hidden", border: "1px solid var(--border-light)" }}>
                    <img src={art.image} alt={art.title} style={{ width: "100%", height: "auto", objectFit: "cover" }} />
                  </div>
                )}
                <div>
                  <div className="ln-eyebrow" style={{ marginBottom: 6 }}>
                    {art.createdAt ? new Date(art.createdAt).toLocaleDateString("mn-MN") : "LINKO JOURNAL"}
                  </div>
                  <h2 className="ln-display" style={{ margin: "0 0 12px", fontSize: 26 }}>{art.title}</h2>
                  <div style={{ fontSize: 14.5, lineHeight: 1.75, color: "var(--ink-body)", whiteSpace: "pre-line" }}>
                    {art.body}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Product Demo Videos */}
        {videos.length > 0 && (
          <div>
            <div className="ln-eyebrow" style={{ marginBottom: 14 }}>
              БҮТЭЭГДЭХҮҮНИЙ ВИДЕО ТАНИЛЦУУЛГА ({videos.length})
            </div>
            <div className="ln-grid-4">
              {videos.map((vid) => (
                <div key={vid.id} className="ln-card" style={{ padding: 14, display: "flex", flexDirection: "column", gap: 10 }}>
                  {vid.thumbnail && (
                    <div style={{ aspectRatio: "16 / 10", borderRadius: 12, overflow: "hidden", background: "var(--cool-white)", padding: 8 }}>
                      <img src={vid.thumbnail} alt={vid.name} loading="lazy" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
                    </div>
                  )}
                  <strong style={{ fontSize: 14, lineHeight: 1.35 }}>{vid.name}</strong>
                  <div style={{ marginTop: "auto", display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {vid.videoUrl && (
                      <a href={vid.videoUrl} target="_blank" rel="noopener noreferrer" className="ln-btn ln-btn-blue ln-btn-sm">
                        <PlayCircle size={13} /> Видео <ExternalLink size={11} />
                      </a>
                    )}
                    {vid.productId && (
                      <Link href={`/products/${vid.productId}`} className="ln-btn ln-btn-light ln-btn-sm">
                        Бараа үзэх
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
