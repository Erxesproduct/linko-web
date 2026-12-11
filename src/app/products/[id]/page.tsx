import React from "react";
import { notFound } from "next/navigation";
import { CATALOG, getProductById, getRelatedProducts } from "@/lib/catalog";
import { ProductDetailClient } from "@/components/ProductDetailClient";

export function generateStaticParams() {
  return CATALOG.products.map((p) => ({ id: String(p.id) }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = getProductById(Number(id));
  if (!product) return { title: "Бүтээгдэхүүн олдсонгүй | LINKO.MN" };
  return {
    title: `${product.name} (${product.brandName}) | LINKO.MN`,
    description: product.description?.slice(0, 160) || `${product.brandName} — ${product.name}`,
  };
}

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = getProductById(Number(id));
  if (!product) notFound();
  const related = getRelatedProducts(product, 4);
  return <ProductDetailClient product={product} related={related} />;
}
