"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

import { authApi, type LoginPayload, type RegisterPayload } from "@/services/api/auth.api";
import { useCartStore } from "@/stores/cart.store";
import type { User } from "@/types/models";

export type AuthStatus = "loading" | "guest" | "authenticated";

interface AuthState {
  user: User | null;
  status: AuthStatus;
  login: (payload: LoginPayload) => Promise<User>;
  register: (payload: RegisterPayload) => Promise<User>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
  clearSession: () => void;
}

/**
 * The credential itself is an httpOnly cookie the browser holds and the API
 * sets; the store only mirrors the identity so the UI can render it. Persisting
 * `user` keeps the header stable on reload, while `refresh()` re-validates the
 * session against `/auth/me`.
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      status: "loading",

      login: async (payload) => {
        const { user } = await authApi.login(payload);

        set({ user, status: "authenticated" });
        void useCartStore.getState().load();

        return user;
      },

      register: async (payload) => {
        const { user } = await authApi.register(payload);

        set({ user, status: "authenticated" });
        void useCartStore.getState().load();

        return user;
      },

      logout: async () => {
        try {
          await authApi.logout();
        } catch {
          // The local session is cleared even when the cookie already expired.
        } finally {
          set({ user: null, status: "guest" });
          useCartStore.getState().reset();
        }
      },

      refresh: async () => {
        try {
          const { user } = await authApi.me();

          set({ user, status: "authenticated" });
          void useCartStore.getState().load();
        } catch {
          set({ user: null, status: "guest" });
          useCartStore.getState().reset();
        }
      },

      clearSession: () => {
        set({ user: null, status: "guest" });
        useCartStore.getState().reset();
      },
    }),
    {
      name: "mobistore-auth",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ user: state.user }),
    },
  ),
);
