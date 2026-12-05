"use client";

import { create } from "zustand";

import { getErrorMessage } from "@/lib/errors";
import { ApiError } from "@/services/api/client";
import { cartApi } from "@/services/api/cart.api";
import type { Cart } from "@/types/models";

export type CartStatus = "idle" | "loading" | "ready" | "error";

interface CartState {
  cart: Cart | null;
  status: CartStatus;
  error: string | null;
  load: () => Promise<void>;
  addItem: (productId: number, quantity: number) => Promise<void>;
  updateItem: (itemId: number, quantity: number) => Promise<void>;
  removeItem: (itemId: number) => Promise<void>;
  reset: () => void;
}

/**
 * The cart is the only piece of state shared across many screens (header badge,
 * cart page, checkout), so it lives in a store instead of component state.
 */
export const useCartStore = create<CartState>((set) => ({
  cart: null,
  status: "idle",
  error: null,

  load: async () => {
    set({ status: "loading", error: null });

    try {
      const cart = await cartApi.get();
      set({ cart, status: "ready", error: null });
    } catch (error) {
      // A guest has no server cart: 401 means "no session", not a failure.
      if (error instanceof ApiError && error.status === 401) {
        set({ cart: null, status: "idle", error: null });
        return;
      }

      set({ status: "error", error: getErrorMessage(error) });
    }
  },

  addItem: async (productId, quantity) => {
    const cart = await cartApi.addItem(productId, quantity);
    set({ cart, status: "ready", error: null });
  },

  updateItem: async (itemId, quantity) => {
    const cart = await cartApi.updateItem(itemId, quantity);
    set({ cart, status: "ready", error: null });
  },

  removeItem: async (itemId) => {
    const cart = await cartApi.removeItem(itemId);
    set({ cart, status: "ready", error: null });
  },

  reset: () => set({ cart: null, status: "idle", error: null }),
}));

export const selectCartCount = (state: CartState): number => state.cart?.total_items ?? 0;
