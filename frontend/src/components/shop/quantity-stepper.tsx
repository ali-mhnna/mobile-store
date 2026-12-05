"use client";

import { Minus, Plus } from "lucide-react";

import { cn } from "@/lib/cn";

interface QuantityStepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  disabled?: boolean;
  className?: string;
}

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  disabled = false,
  className,
}: QuantityStepperProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-line bg-white p-1",
        disabled && "opacity-60",
        className,
      )}
    >
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={disabled || value >= max}
        aria-label="زيادة الكمية"
        className="grid size-8 place-items-center rounded-full text-ink/60 transition hover:bg-ink/5 hover:text-ink disabled:opacity-40"
      >
        <Plus className="size-3.5" aria-hidden />
      </button>
      <span className="min-w-8 text-center text-sm font-bold tabular-nums text-ink">{value}</span>
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={disabled || value <= min}
        aria-label="تقليل الكمية"
        className="grid size-8 place-items-center rounded-full text-ink/60 transition hover:bg-ink/5 hover:text-ink disabled:opacity-40"
      >
        <Minus className="size-3.5" aria-hidden />
      </button>
    </div>
  );
}
