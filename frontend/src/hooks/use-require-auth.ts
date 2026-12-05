"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

import { useAuthStore } from "@/stores/auth.store";
import type { UserRole } from "@/types/models";

interface RequireAuthOptions {
  role?: UserRole;
}

/**
 * Route guard for client-rendered pages. Returns `isReady` so pages can show a
 * skeleton instead of flashing protected content.
 */
export function useRequireAuth({ role }: RequireAuthOptions = {}) {
  const status = useAuthStore((state) => state.status);
  const user = useAuthStore((state) => state.user);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (status === "guest") {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }

    if (status === "authenticated" && role && user?.role !== role) {
      router.replace("/");
    }
  }, [status, role, user, router, pathname]);

  return {
    user,
    status,
    isReady: status === "authenticated" && (!role || user?.role === role),
  };
}
