"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { PaginationMeta } from "@/types/api";

interface PaginationProps {
  meta: PaginationMeta;
  onPageChange: (page: number) => void;
}

export function Pagination({ meta, onPageChange }: PaginationProps) {
  if (meta.last_page <= 1) {
    return null;
  }

  return (
    <nav className="flex items-center justify-between gap-4 pt-2" aria-label="التنقل بين الصفحات">
      <Button
        variant="outline"
        size="sm"
        disabled={meta.current_page <= 1}
        onClick={() => onPageChange(meta.current_page - 1)}
      >
        <ChevronRight className="size-4" aria-hidden />
        السابق
      </Button>

      <p className="text-xs font-medium text-muted">
        صفحة <span className="text-ink">{meta.current_page}</span> من {meta.last_page}
      </p>

      <Button
        variant="outline"
        size="sm"
        disabled={meta.current_page >= meta.last_page}
        onClick={() => onPageChange(meta.current_page + 1)}
      >
        التالي
        <ChevronLeft className="size-4" aria-hidden />
      </Button>
    </nav>
  );
}
