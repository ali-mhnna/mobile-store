"use client";

import { RefreshCcw, TriangleAlert } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({ message, onRetry, className }: ErrorStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-3xl border border-rose-100 bg-rose-50/50 px-6 py-14 text-center",
        className,
      )}
      role="alert"
    >
      <span className="mb-4 grid size-14 place-items-center rounded-2xl bg-rose-100 text-rose-600">
        <TriangleAlert className="size-6" aria-hidden />
      </span>
      <h3 className="text-base font-bold text-ink">تعذّر تحميل البيانات</h3>
      <p className="mt-1.5 max-w-md text-sm leading-6 text-rose-700/80">{message}</p>
      {onRetry ? (
        <Button variant="outline" size="sm" className="mt-6" onClick={onRetry}>
          <RefreshCcw className="size-3.5" aria-hidden />
          إعادة المحاولة
        </Button>
      ) : null}
    </div>
  );
}
