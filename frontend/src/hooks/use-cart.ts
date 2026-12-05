"use client";

import { useEffect } from "react";

import { useCartStore } from "@/stores/cart.store";

/** Keeps the cart page in sync with the shared cart store. */
export function useCart() {
  const cart = useCartStore((state) => state.cart);
  const status = useCartStore((state) => state.status);
  const error = useCartStore((state) => state.error);
  const load = useCartStore((state) => state.load);
  const updateItem = useCartStore((state) => state.updateItem);
  const removeItem = useCartStore((state) => state.removeItem);

  useEffect(() => {
    void load();
  }, [load]);

  return { cart, status, error, refetch: load, updateItem, removeItem };
}
