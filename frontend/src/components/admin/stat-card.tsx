import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/cn";

type StatTone = "ink" | "accent" | "emerald" | "amber" | "sky";

const TONES: Record<StatTone, string> = {
  ink: "bg-ink text-paper",
  accent: "bg-accent-soft text-accent-ink",
  emerald: "bg-emerald-50 text-emerald-700",
  amber: "bg-amber-50 text-amber-700",
  sky: "bg-sky-50 text-sky-700",
};

interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
  icon: LucideIcon;
  tone?: StatTone;
}

export function StatCard({ label, value, hint, icon: Icon, tone = "ink" }: StatCardProps) {
  return (
    <div className="rounded-3xl border border-line/70 bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-medium text-muted">{label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-ink">{value}</p>
        </div>
        <span className={cn("grid size-10 place-items-center rounded-xl", TONES[tone])}>
          <Icon className="size-[18px]" aria-hidden />
        </span>
      </div>
      {hint ? <p className="mt-3 text-[10px] text-muted">{hint}</p> : null}
    </div>
  );
}
