export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductVariant {
  id: string;
  name: string;
  optionTitle: string;
  price: number;
  stock: number;
  inStock: boolean;
}

export interface Product {
  id: number;
  slug: string;
  sku: string;
  name: string;
  description: string;
  specs: ProductSpec[];
  price: number;
  compareAtPrice: number | null;
  discountPercent: number;
  inStock: boolean;
  stock: number;
  categoryIds: number[];
  primaryCategoryId: number;
  brandId: number | null;
  brandName: string;
  deviceFamilies: string[];
  compatibleModels: string[];
  isBestseller: boolean;
  isFeatured: boolean;
  thumbnail: string;
  images: string[];
  variants: ProductVariant[];
  videoUrl: string | null;
  createdAt: string | null;
}

export interface CategoryChild {
  id: number;
  name: string;
  count: number;
}

export interface Category {
  id: number;
  name: string;
  image: string | null;
  count: number;
  children: CategoryChild[];
}

export interface Brand {
  id: number;
  name: string;
  image: string | null;
  count: number;
}

export interface ProductVideo {
  id: number;
  productId: number | null;
  name: string;
  price: number;
  videoUrl: string | null;
  thumbnail: string | null;
}

export interface Article {
  id: number;
  title: string;
  summary: string;
  body: string;
  image: string | null;
  isFeatured: boolean;
  createdAt: string | null;
}

export interface Banner {
  id: number;
  title: string;
  image: string;
  position: string;
  mobileBanner: boolean;
  url: string | null;
}

export interface CatalogData {
  importedAt: string;
  source: string;
  shopId: number;
  shop: {
    name: string;
    logo: string | null;
    phone: string;
    email: string;
    address: string;
    facebookUrl: string;
    instagramUrl: string;
    deliveryRule: string;
    paymentRule: string;
    termsOfService: string;
  };
  stats: {
    totalProducts: number;
    inStockProducts: number;
    saleProducts: number;
    featuredProducts: number;
    totalCategories: number;
    totalBrands: number;
    totalVideos: number;
    totalArticles: number;
  };
  bestsellerIds: number[];
  banners: Banner[];
  categories: Category[];
  brands: Brand[];
  videos: ProductVideo[];
  articles: Article[];
  products: Product[];
}

export interface CartItem {
  productId: number;
  variantId?: string;
  variantName?: string;
  name: string;
  price: number;
  compareAtPrice: number | null;
  image: string;
  quantity: number;
  sku: string;
  brandName: string;
}

export type OrderStatusKey =
  | "pending_payment"
  | "payment_verified"
  | "packing"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export interface LocalOrder {
  orderNumber: string;
  createdAt: string;
  status: OrderStatusKey;
  paymentMethod: "qpay_pending" | "installment_pending" | "store_pickup_pay";
  deliveryZoneId: string;
  deliveryZoneName: string;
  deliveryFee: number;
  subtotal: number;
  total: number;
  customer: {
    name: string;
    phone: string;
    email?: string;
    district?: string;
    address: string;
    notes?: string;
  };
  items: CartItem[];
}
