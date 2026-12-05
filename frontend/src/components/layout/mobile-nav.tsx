"use client";

import { Home, ShoppingBag, Smartphone, User2 } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/cn";
import { selectCartCount, useCartStore } from "@/stores/cart.store";
import { useAuthStore } from "@/stores/auth.store";

const ITEMS = [
  { href: "/", label: "الرئيسية", icon: Home },
  { href: "/products", label: "المتجر", icon: Smartphone },
  { href: "/cart", label: "السلة", icon: ShoppingBag },
  { href: "/orders", label: "طلباتي", icon: User2 },
];

export function MobileNav() {
  const pathname = usePathname();
  const cartCount = useCartStore(selectCartCount);
  const isAdmin = useAuthStore((state) => state.user?.role === "admin");

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden">
      <div className="grid grid-cols-4">
        {ITEMS.map((item) => {
          const active =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative flex flex-col items-center gap-1 py-2.5 text-[10px] font-semibold transition",
                active ? "text-accent" : "text-ink/45",
              )}
            >
              <item.icon className="size-5" aria-hidden />
              {item.label}
              {item.href === "/cart" && cartCount > 0 ? (
                <span className="absolute top-1.5 end-[calc(50%-18px)] grid h-4 min-w-4 place-items-center rounded-full bg-accent px-1 text-[9px] text-white">
                  {cartCount}
                </span>
              ) : null}
            </Link>
          );
        })}
      </div>
      {isAdmin ? (
        <Link
          href="/admin"
          className="block border-t border-line/70 py-2 text-center text-[11px] font-semibold text-ink/50"
        >
          لوحة التحكم
        </Link>
      ) : null}
    </nav>
  );
}
