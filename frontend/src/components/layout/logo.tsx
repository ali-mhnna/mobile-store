import { Smartphone } from "lucide-react";
import Link from "next/link";

import { cn } from "@/lib/cn";

interface LogoProps {
  className?: string;
  tone?: "ink" | "paper";
}

export function Logo({ className, tone = "ink" }: LogoProps) {
  return (
    <Link
      href="/"
      className={cn("group inline-flex shrink-0 items-center gap-2.5", className)}
      aria-label="موبي ستور — الصفحة الرئيسية"
    >
      <span className="grid size-9 place-items-center rounded-xl bg-ink text-paper shadow-[0_8px_20px_-10px_rgba(11,11,15,0.9)] transition-transform duration-500 group-hover:-rotate-6">
        <Smartphone className="size-4" aria-hidden />
      </span>
      <span
        className={cn(
          "text-lg font-bold tracking-tight",
          tone === "paper" ? "text-paper" : "text-ink",
        )}
      >
        موبي<span className="text-accent">ستور</span>
      </span>
    </Link>
  );
}
