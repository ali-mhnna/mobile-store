"use client";

import { Pencil, Tag, Trash2, X } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/format";
import type { Brand } from "@/types/models";

interface BrandsTableProps {
  brands: Brand[];
  pendingBrandId: number | null;
  onEdit: (brand: Brand) => void;
  onDelete: (brand: Brand) => void;
}

export function BrandsTable({
  brands,
  pendingBrandId,
  onEdit,
  onDelete,
}: BrandsTableProps) {
  const [confirmBrandId, setConfirmBrandId] = useState<number | null>(null);

  return (
    <div className="overflow-x-auto rounded-3xl border border-line/70 bg-white">
      <table className="w-full min-w-[44rem] text-start text-xs">
        <thead>
          <tr className="border-b border-line/70 text-[10px] uppercase tracking-wider text-muted">
            <th className="px-5 py-3.5 text-start font-semibold">العلامة</th>
            <th className="px-5 py-3.5 text-start font-semibold">المعرّف</th>
            <th className="px-5 py-3.5 text-start font-semibold">المنتجات</th>
            <th className="px-5 py-3.5 text-start font-semibold">تاريخ الإضافة</th>
            <th className="px-5 py-3.5 text-start font-semibold">إجراءات</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line/60">
          {brands.map((brand) => {
            const isPending = pendingBrandId === brand.id;
            const isConfirming = confirmBrandId === brand.id;

            return (
              <tr key={brand.id} className={cn("transition", isPending && "opacity-60")}>
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <span className="relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-xl bg-paper">
                      {brand.logo ? (
                        <Image
                          src={brand.logo}
                          alt={brand.name}
                          fill
                          sizes="40px"
                          className="object-contain p-1.5"
                        />
                      ) : (
                        <Tag className="size-4 text-ink/35" aria-hidden />
                      )}
                    </span>
                    <p className="min-w-0 truncate font-semibold text-ink">{brand.name}</p>
                  </div>
                </td>

                <td className="px-5 py-4 text-ink/55" dir="ltr">
                  {brand.slug}
                </td>

                <td className="px-5 py-4">
                  <span className="rounded-full bg-ink/[0.05] px-2.5 py-1 text-[10px] font-bold text-ink/70">
                    {brand.products_count ?? 0}
                  </span>
                </td>

                <td className="px-5 py-4 text-ink/60">{formatDate(brand.created_at)}</td>

                <td className="px-5 py-4">
                  {isConfirming ? (
                    <div className="flex items-center gap-1.5">
                      <Button
                        variant="primary"
                        size="sm"
                        className="h-8 bg-rose-600 px-3 text-[10px] shadow-none hover:bg-rose-700"
                        disabled={isPending}
                        onClick={() => {
                          setConfirmBrandId(null);
                          onDelete(brand);
                        }}
                      >
                        تأكيد الحذف
                      </Button>
                      <button
                        type="button"
                        onClick={() => setConfirmBrandId(null)}
                        className="grid size-8 place-items-center rounded-full text-ink/40 transition hover:bg-ink/5 hover:text-ink"
                        aria-label="إلغاء الحذف"
                      >
                        <X className="size-3.5" aria-hidden />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => onEdit(brand)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[10px] font-semibold text-ink/60 transition hover:border-ink/30 hover:bg-ink/5 hover:text-ink disabled:opacity-50"
                        aria-label={`تعديل ${brand.name}`}
                      >
                        <Pencil className="size-3.5" aria-hidden />
                        تعديل
                      </button>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => setConfirmBrandId(brand.id)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[10px] font-semibold text-ink/50 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                        aria-label={`حذف ${brand.name}`}
                      >
                        <Trash2 className="size-3.5" aria-hidden />
                        حذف
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
