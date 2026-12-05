"use client";

import { useEffect, type ReactNode } from "react";

import { AUTH_EXPIRED_EVENT } from "@/lib/constants";
import { useAuthStore } from "@/stores/auth.store";

/**
 * Boots the session once on the client: asks the API who the cookie belongs to
 * and reacts to a session that expired in another tab.
 */
export function Providers({ children }: { children: ReactNode }) {
  useEffect(() => {
    // Drop the bearer token left behind by the previous token-based auth.
    window.localStorage.removeItem("mobistore.token");

    void useAuthStore.getState().refresh();

    const handleExpired = () => useAuthStore.getState().clearSession();
    window.addEventListener(AUTH_EXPIRED_EVENT, handleExpired);

    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, handleExpired);
  }, []);

  return <>{children}</>;
}
