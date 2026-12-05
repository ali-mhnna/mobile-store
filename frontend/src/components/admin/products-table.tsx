"use client";

import { Pencil, Trash2, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/cn";
import type { Product } from "@/types/models";

interface ProductsTableProps {
  products: Product[];
  pendingProductId: number | null;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
}

export function ProductsTable({
  products,
  pendingProductId,
  onEdit,
  onDelete,
}: ProductsTableProps) {
  const [confirmProductId, setConfirmProductId] = useState<number | null>(null);

  return (
    <div className="overflow-x-auto rounded-3xl border border-line/70 bg-white">
      <table className="w-full min-w-[48rem] text-start text-xs">
        <thead>
          <tr className="border-b border-line/70 text-[10px] uppercase tracking-wider text-muted">
            <th className="px-5 py-3.5 text-start font-semibold">المنتج</th>
            <th className="px-5 py-3.5 text-start font-semibold">العلامة</th>
            <th className="px-5 py-3.5 text-start font-semibold">السعر</th>
            <th className="px-5 py-3.5 text-start font-semibold">المخزون</th>
            <th className="px-5 py-3.5 text-start font-semibold">الحالة</th>
            <th className="px-5 py-3.5 text-start font-semibold">إجراءات</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line/60">
          {products.map((product) => {
            const isPending = pendingProductId === product.id;
            const isConfirming = confirmProductId === product.id;

            return (
              <tr key={product.id} className={cn("transition", isPending && "opacity-60")}>
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <span className="relative size-10 shrink-0 overflow-hidden rounded-xl bg-paper">
                      {product.image ? (
                        <Image
                          src={product.image}
                          alt={product.name}
                          fill
                          sizes="40px"
                          className="object-cover"
                        />
                      ) : null}
                    </span>
                    <div className="min-w-0">
                      <Link
                        href={`/products/${product.slug}`}
                        className="line-clamp-1 font-semibold text-ink hover:text-accent"
                      >
                        {product.name}
                      </Link>
                      <p className="mt-0.5 text-[10px] text-muted">
                        {product.specs?.storage ?? "—"}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-4 text-ink/60">{product.brand?.name ?? "—"}</td>
                <td className="px-5 py-4 font-semibold text-ink">
                  {formatPrice(product.price)}
                </td>
                <td className="px-5 py-4">
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-1 text-[10px] font-bold",
                      product.stock === 0
                        ? "bg-rose-50 text-rose-700"
                        : product.stock <= 5
                          ? "bg-amber-50 text-amber-700"
                          : "bg-emerald-50 text-emerald-700",
                    )}
                  >
                    {product.stock} قطعة
                  </span>
                </td>
                <td className="px-5 py-4">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 text-[10px] font-semibold",
                      product.is_active ? "text-emerald-600" : "text-ink/40",
                    )}
                  >
                    <span
                      className={cn(
                        "size-1.5 rounded-full",
                        product.is_active ? "bg-emerald-500" : "bg-ink/25",
                      )}
                    />
                    {product.is_active ? "نشط" : "موقوف"}
                  </span>
                </td>
                <td className="px-5 py-4">
                  {isConfirming ? (
                    <div className="flex items-center gap-1.5">
                      <Button
                        variant="primary"
                        size="sm"
                        className="h-8 bg-rose-600 px-3 text-[10px] shadow-none hover:bg-rose-700"
                        disabled={isPending}
                        onClick={() => {
                          setConfirmProductId(null);
                          onDelete(product);
                        }}
                      >
                        تأكيد الحذف
                      </Button>
                      <button
                        type="button"
                        onClick={() => setConfirmProductId(null)}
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
                        onClick={() => onEdit(product)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[10px] font-semibold text-ink/60 transition hover:border-ink/30 hover:bg-ink/5 hover:text-ink disabled:opacity-50"
                        aria-label={`تعديل ${product.name}`}
                      >
                        <Pencil className="size-3.5" aria-hidden />
                        تعديل
                      </button>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => setConfirmProductId(product.id)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[10px] font-semibold text-ink/50 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                        aria-label={`حذف ${product.name}`}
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
