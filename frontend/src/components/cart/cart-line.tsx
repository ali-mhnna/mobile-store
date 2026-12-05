"use client";

import { motion } from "framer-motion";
import { Trash2 } from "lucide-react";
import Link from "next/link";

import { DeviceArtwork } from "@/components/shop/device-artwork";
import { QuantityStepper } from "@/components/shop/quantity-stepper";
import { formatPrice } from "@/lib/format";
import type { CartItem } from "@/types/models";

interface CartLineProps {
  item: CartItem;
  isPending: boolean;
  onChangeQuantity: (quantity: number) => void;
  onRemove: () => void;
}

export function CartLine({ item, isPending, onChangeQuantity, onRemove }: CartLineProps) {
  const product = item.product;

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.2 } }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="flex gap-4 rounded-3xl border border-line/70 bg-white p-3 sm:p-4"
    >
      <Link href={`/products/${product?.slug ?? ""}`} className="w-24 shrink-0 sm:w-28">
        <DeviceArtwork
          image={product?.image ?? null}
          brandName={product?.brand?.name ?? "Mobi"}
          brandSlug={product?.brand?.slug ?? ""}
          modelName={product?.name ?? ""}
          sizes="112px"
          className="rounded-2xl"
        />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted">
              {product?.brand?.name ?? "موبي"}
            </p>
            <h3 className="mt-0.5 line-clamp-2 text-sm font-semibold leading-6 text-ink">
              <Link href={`/products/${product?.slug ?? ""}`} className="hover:text-accent">
                {product?.name ?? "منتج غير متاح"}
              </Link>
            </h3>
            <p className="mt-1 text-[11px] text-muted">{formatPrice(item.unit_price)} للقطعة</p>
          </div>

          <button
            type="button"
            onClick={onRemove}
            disabled={isPending}
            aria-label="حذف من السلة"
            className="grid size-8 shrink-0 place-items-center rounded-full text-ink/35 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40"
          >
            <Trash2 className="size-4" aria-hidden />
          </button>
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <QuantityStepper
            value={item.quantity}
            onChange={onChangeQuantity}
            disabled={isPending}
            max={Math.min(99, product?.stock ?? 99)}
          />
          <p className="text-sm font-bold text-ink">{formatPrice(item.subtotal)}</p>
        </div>
      </div>
    </motion.li>
  );
}
