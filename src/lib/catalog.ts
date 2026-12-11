import catalogJson from "@/data/catalog.json";
import type { Article, Brand, CatalogData, Category, Product, ProductVideo } from "./types";

export const CATALOG = catalogJson as CatalogData;

export const CATEGORY_IDS = {
  APPLE: 277179,
  APPLE_IPHONE: 277180,
  APPLE_IPAD: 277181,
  APPLE_MAC: 277182,
  APPLE_AIRPODS: 277183,
  APPLE_WATCH: 277184,
  APPLE_ACCESSORIES: 277185,
  IPHONE_CASES: 247762,
  IPAD_ACCESSORIES: 259175,
  SCREEN_PROTECTORS: 247766,
  AIRPODS_CASES: 275364,
  EARPHONES: 317834,
  SPEAKERS: 317835,
  POWER_BANKS: 247768,
  CHARGERS: 248306,
  SMART_DEVICES: 345098,
  BATTERIES: 248039,
  GIFT_BUNDLES: 274821,
} as const;

export const BRAND_IDS = {
  MOMAX: 7863,
  ESR: 8306,
  APPLE: 9020,
  VONIKO: 7865,
  LDNIO: 7870,
  ENERGIZER: 10926,
} as const;

export function getAllProducts(): Product[] {
  return CATALOG.products;
}

export function getInStockProducts(): Product[] {
  return CATALOG.products.filter((p) => p.inStock);
}

export function getAllCategories(): Category[] {
  return CATALOG.categories;
}

export function getAllBrands(): Brand[] {
  return CATALOG.brands;
}

export function getAllArticles(): Article[] {
  return CATALOG.articles;
}

export function getAllVideos(): ProductVideo[] {
  return CATALOG.videos;
}

export function getProductById(id: number): Product | undefined {
  return CATALOG.products.find((p) => p.id === id);
}

export function getProductsByCategory(categoryId: number): Product[] {
  return CATALOG.products.filter((p) => p.categoryIds.includes(categoryId));
}

export function getProductsByBrand(brandId: number): Product[] {
  return CATALOG.products.filter((p) => p.brandId === brandId);
}

export function getProductsByBrandName(name: string): Product[] {
  const q = name.toLowerCase();
  return CATALOG.products.filter((p) => p.brandName.toLowerCase() === q);
}

export function getSaleProducts(): Product[] {
  return CATALOG.products.filter((p) => p.discountPercent > 0);
}

export function getFeaturedProducts(): Product[] {
  return CATALOG.products.filter((p) => p.isFeatured && p.inStock);
}

export function getPowerAndChargingProducts(): Product[] {
  return CATALOG.products.filter(
    (p) => p.categoryIds.includes(CATEGORY_IDS.POWER_BANKS) || p.categoryIds.includes(CATEGORY_IDS.CHARGERS)
  );
}

export function getAudioProducts(): Product[] {
  return CATALOG.products.filter(
    (p) => p.categoryIds.includes(CATEGORY_IDS.EARPHONES) || p.categoryIds.includes(CATEGORY_IDS.SPEAKERS)
  );
}

export function getBatteryProducts(): Product[] {
  return CATALOG.products.filter(
    (p) =>
      p.categoryIds.includes(CATEGORY_IDS.BATTERIES) ||
      p.brandId === BRAND_IDS.ENERGIZER ||
      p.brandId === BRAND_IDS.VONIKO
  );
}

export function getGiftBundles(): Product[] {
  return CATALOG.products.filter((p) => p.categoryIds.includes(CATEGORY_IDS.GIFT_BUNDLES));
}

export function getAppleEcosystemProducts(): Product[] {
  return CATALOG.products.filter(
    (p) =>
      p.categoryIds.includes(CATEGORY_IDS.APPLE) ||
      p.deviceFamilies.length > 0
  );
}

export function getDeviceModelsByFamily(): Record<string, string[]> {
  const map: Record<string, Set<string>> = {
    iPhone: new Set(),
    iPad: new Set(),
    AirPods: new Set(),
    "Apple Watch": new Set(),
    Mac: new Set(),
  };
  for (const p of CATALOG.products) {
    if (!p.inStock) continue;
    for (const model of p.compatibleModels) {
      if (model.startsWith("iPhone")) map.iPhone.add(model);
      else if (model.startsWith("iPad")) map.iPad.add(model);
      else if (model.startsWith("AirPods")) map.AirPods.add(model);
      else if (model.startsWith("Apple Watch")) map["Apple Watch"].add(model);
      else if (model.startsWith("Mac")) map.Mac.add(model);
    }
  }
  const out: Record<string, string[]> = {};
  for (const [k, set] of Object.entries(map)) {
    out[k] = Array.from(set).sort((a, b) => b.localeCompare(a));
  }
  return out;
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  const sameCategory = CATALOG.products.filter(
    (p) =>
      p.id !== product.id &&
      p.inStock &&
      (p.primaryCategoryId === product.primaryCategoryId ||
        p.categoryIds.some((cid) => product.categoryIds.includes(cid)))
  );
  const sameBrand = CATALOG.products.filter(
    (p) =>
      p.id !== product.id &&
      p.inStock &&
      p.brandId === product.brandId &&
      !sameCategory.some((s) => s.id === p.id)
  );
  return [...sameCategory, ...sameBrand].slice(0, limit);
}
