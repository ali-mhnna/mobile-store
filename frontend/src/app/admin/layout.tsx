"use client";

import { LayoutDashboard, LogOut, Package, ShoppingCart, Tags, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

import { Logo } from "@/components/layout/logo";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/cn";
import { useRequireAuth } from "@/hooks/use-require-auth";
import { useAuthStore } from "@/stores/auth.store";

const ADMIN_LINKS = [
  { href: "/admin", label: "لوحة التحكم", icon: LayoutDashboard },
  { href: "/admin/orders", label: "الطلبات", icon: ShoppingCart },
  { href: "/admin/products", label: "المنتجات", icon: Package },
  { href: "/admin/brands", label: "العلامات", icon: Tags },
  { href: "/admin/users", label: "المستخدمون", icon: Users },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { isReady, user } = useRequireAuth({ role: "admin" });
  const logout = useAuthStore((state) => state.logout);

  if (!isReady) {
    return (
      <div className="grid min-h-screen place-items-center bg-paper px-6">
        <div className="w-full max-w-xs space-y-3">
          <Skeleton className="mx-auto size-12 rounded-2xl" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-2/3 mx-auto" />
        </div>
      </div>
    );
  }

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  return (
    <div className="flex min-h-screen bg-paper">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-e border-line bg-white/70 p-5 md:flex">
        <Logo />

        <nav className="mt-8 space-y-1">
          {ADMIN_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                isActive(link.href)
                  ? "bg-ink text-paper"
                  : "text-ink/60 hover:bg-ink/5 hover:text-ink",
              )}
            >
              <link.icon className="size-4" aria-hidden />
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="mt-auto space-y-3 border-t border-line pt-4">
          <div className="px-1">
            <p className="truncate text-xs font-bold text-ink">{user?.name}</p>
            <p className="truncate text-[10px] text-muted">{user?.email}</p>
          </div>
          <div className="flex items-center justify-between">
            <Link
              href="/"
              className="text-[11px] font-semibold text-ink/50 transition hover:text-ink"
            >
              العودة للمتجر
            </Link>
            <button
              type="button"
              onClick={() => void logout()}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-ink/40 transition hover:text-rose-600"
            >
              <LogOut className="size-3.5" aria-hidden />
              خروج
            </button>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-line/70 bg-paper/90 backdrop-blur-xl">
          <div className="flex h-16 items-center justify-between gap-3 px-4 md:px-8">
            <div className="md:hidden">
              <Logo />
            </div>
            <p className="hidden text-sm font-bold text-ink md:block">لوحة تحكم المتجر</p>
            <div className="flex items-center gap-2">
              <span className="hidden text-[11px] text-muted sm:inline">
                {user?.name}
              </span>
              <Link
                href="/"
                className="rounded-full border border-line px-3 py-1.5 text-[11px] font-semibold text-ink/60 transition hover:text-ink"
              >
                المتجر
              </Link>
            </div>
          </div>

          <nav className="hide-scrollbar flex gap-1 overflow-x-auto border-t border-line/60 px-3 py-2 md:hidden">
            {ADMIN_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
                  isActive(link.href)
                    ? "bg-ink text-paper"
                    : "text-ink/55 hover:text-ink",
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </header>

        <main className="flex-1 px-4 py-6 md:px-8 md:py-8">{children}</main>
      </div>
    </div>
  );
}
