"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { CartItem, LocalOrder, Product, ProductVariant } from "./types";

interface StoreContextValue {
  cart: CartItem[];
  wishlist: number[];
  orders: LocalOrder[];
  cartCount: number;
  cartSubtotal: number;
  isCartOpen: boolean;
  isSearchOpen: boolean;
  toastMessage: string | null;
  openCart: () => void;
  closeCart: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  addToCart: (product: Product, quantity?: number, variant?: ProductVariant) => void;
  updateCartQty: (productId: number, quantity: number, variantId?: string) => void;
  removeFromCart: (productId: number, variantId?: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: number, productName?: string) => void;
  isWishlisted: (productId: number) => boolean;
  placeOrder: (payload: Omit<LocalOrder, "orderNumber" | "createdAt" | "status">) => LocalOrder;
  showToast: (msg: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_KEY = "linko_cart_v1";
const WISHLIST_KEY = "linko_wishlist_v1";
const ORDERS_KEY = "linko_orders_v1";

function safeRead<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [orders, setOrders] = useState<LocalOrder[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      setCart(safeRead<CartItem[]>(CART_KEY, []));
      setWishlist(safeRead<number[]>(WISHLIST_KEY, []));
      setOrders(safeRead<LocalOrder[]>(ORDERS_KEY, []));
      setHydrated(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
    } catch {
      // ignore
    }
  }, [orders, hydrated]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2800);
  }, []);

  const addToCart = useCallback(
    (product: Product, quantity = 1, variant?: ProductVariant) => {
      if (!product.inStock) {
        showToast("Энэ бүтээгдэхүүн одоогоор дууссан байна.");
        return;
      }
      if (variant && !variant.inStock) {
        showToast(`${variant.name} сонголт одоогоор дууссан байна.`);
        return;
      }
      const maxStock = variant ? Math.max(1, variant.stock) : Math.max(1, product.stock);
      const effectivePrice = variant ? variant.price : product.price;
      const variantId = variant?.id;

      setCart((prev) => {
        const idx = prev.findIndex(
          (it) => it.productId === product.id && (it.variantId || "") === (variantId || "")
        );
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = { ...updated[idx], quantity: Math.min(maxStock, updated[idx].quantity + quantity) };
          return updated;
        }
        return [
          ...prev,
          {
            productId: product.id,
            variantId,
            variantName: variant?.name,
            name: product.name,
            price: effectivePrice,
            compareAtPrice: product.compareAtPrice,
            image: product.thumbnail,
            quantity: Math.min(maxStock, quantity),
            sku: product.sku,
            brandName: product.brandName,
          },
        ];
      });

      showToast(`Сагсанд нэмлээ: ${product.name}`);
      setIsCartOpen(true);
    },
    [showToast]
  );

  const updateCartQty = useCallback((productId: number, quantity: number, variantId?: string) => {
    setCart((prev) => {
      if (quantity <= 0) {
        return prev.filter(
          (it) => !(it.productId === productId && (it.variantId || "") === (variantId || ""))
        );
      }
      return prev.map((it) =>
        it.productId === productId && (it.variantId || "") === (variantId || "")
          ? { ...it, quantity: Math.min(20, quantity) }
          : it
      );
    });
  }, []);

  const removeFromCart = useCallback((productId: number, variantId?: string) => {
    setCart((prev) =>
      prev.filter((it) => !(it.productId === productId && (it.variantId || "") === (variantId || "")))
    );
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleWishlist = useCallback(
    (productId: number, productName?: string) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        if (exists) {
          showToast("Хадгалсан жагсаалтаас хаслаа");
          return prev.filter((id) => id !== productId);
        }
        showToast(productName ? `Хадгаллаа: ${productName}` : "Хадгалсан жагсаалтад нэмлээ");
        return [productId, ...prev];
      });
    },
    [showToast]
  );

  const isWishlisted = useCallback((productId: number) => wishlist.includes(productId), [wishlist]);

  const placeOrder = useCallback(
    (payload: Omit<LocalOrder, "orderNumber" | "createdAt" | "status">): LocalOrder => {
      const randomNum = Math.floor(100000 + Math.random() * 900000);
      const order: LocalOrder = {
        ...payload,
        orderNumber: `LN-${randomNum}`,
        createdAt: new Date().toISOString(),
        status: "pending_payment",
      };
      setOrders((prev) => [order, ...prev]);
      setCart([]);
      showToast(`Захиалга #${order.orderNumber} бүртгэгдлээ`);
      return order;
    },
    [showToast]
  );

  const cartCount = useMemo(() => cart.reduce((s, it) => s + it.quantity, 0), [cart]);
  const cartSubtotal = useMemo(() => cart.reduce((s, it) => s + it.price * it.quantity, 0), [cart]);

  const value = useMemo<StoreContextValue>(
    () => ({
      cart,
      wishlist,
      orders,
      cartCount,
      cartSubtotal,
      isCartOpen,
      isSearchOpen,
      toastMessage,
      openCart: () => setIsCartOpen(true),
      closeCart: () => setIsCartOpen(false),
      openSearch: () => setIsSearchOpen(true),
      closeSearch: () => setIsSearchOpen(false),
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isWishlisted,
      placeOrder,
      showToast,
    }),
    [
      cart,
      wishlist,
      orders,
      cartCount,
      cartSubtotal,
      isCartOpen,
      isSearchOpen,
      toastMessage,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      toggleWishlist,
      isWishlisted,
      placeOrder,
      showToast,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
