"use client";

import { LogOut, ShoppingBag, User2 } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { Logo } from "@/components/layout/logo";
import { Skeleton } from "@/components/ui/skeleton";
import { buttonStyles } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { NAV_LINKS } from "@/lib/constants";
import { selectCartCount, useCartStore } from "@/stores/cart.store";
import { useAuthStore } from "@/stores/auth.store";

export function Header() {
  const pathname = usePathname();
  const authStatus = useAuthStore((state) => state.status);
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const cartCount = useCartStore(selectCartCount);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-40 border-b border-line/60 bg-paper/85 backdrop-blur-xl">
      <div className="container-page flex h-16 items-center gap-3">
        <Logo />

        <nav className="mx-auto hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-full px-3.5 py-2 text-sm font-medium transition",
                isActive(link.href)
                  ? "bg-ink text-paper"
                  : "text-ink/60 hover:bg-ink/5 hover:text-ink",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="ms-auto flex items-center gap-1.5 md:ms-0">
          <Link
            href="/cart"
            aria-label="سلة المشتريات"
            className="relative grid size-10 place-items-center rounded-full text-ink/70 transition hover:bg-ink/5 hover:text-ink"
          >
            <ShoppingBag className="size-[18px]" aria-hidden />
            {cartCount > 0 ? (
              <span className="absolute -end-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[10px] font-bold text-white">
                {cartCount}
              </span>
            ) : null}
          </Link>

          {authStatus === "loading" ? (
            <Skeleton className="size-9 rounded-full" />
          ) : authStatus === "authenticated" && user ? (
            <div className="flex items-center gap-1">
              <Link
                href={user.role === "admin" ? "/admin" : "/orders"}
                className="inline-flex h-9 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold text-ink/75 transition hover:bg-ink/5 hover:text-ink"
              >
                <User2 className="size-4" aria-hidden />
                <span className="hidden sm:inline">{user.name.split(" ")[0]}</span>
              </Link>
              <button
                type="button"
                onClick={() => void logout()}
                aria-label="تسجيل الخروج"
                className="grid size-9 place-items-center rounded-full text-ink/40 transition hover:bg-rose-50 hover:text-rose-600"
              >
                <LogOut className="size-4" aria-hidden />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <Link
                href="/login"
                className={buttonStyles({ variant: "dark", size: "sm" })}
              >
                دخول
              </Link>
              <Link
                href="/register"
                className={buttonStyles({ variant: "ghost", size: "sm", className: "hidden sm:inline-flex" })}
              >
                حساب جديد
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
