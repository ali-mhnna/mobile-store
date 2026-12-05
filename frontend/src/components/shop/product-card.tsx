"use client";

import { motion } from "framer-motion";
import Link from "next/link";

import { AddToCartButton } from "@/components/cart/add-to-cart-button";
import { DeviceArtwork } from "@/components/shop/device-artwork";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/types/models";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const specs = product.specs
    ? Object.entries(product.specs)
        .filter(([key]) => key === "storage" || key === "ram")
        .slice(0, 2)
    : [];

  const isLowStock = product.stock > 0 && product.stock <= 5;
  const isSoldOut = product.stock === 0;

  return (
    <motion.article
      whileHover={{ y: -6 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="group flex flex-col overflow-hidden rounded-3xl border border-line/70 bg-white p-3 shadow-[0_2px_12px_rgba(11,11,15,0.04)] transition-shadow duration-500 hover:shadow-[0_30px_60px_-35px_rgba(11,11,15,0.5)]"
    >
      <Link href={`/products/${product.slug}`} className="relative block">
        <DeviceArtwork
          image={product.image}
          brandName={product.brand?.name ?? "Mobi"}
          brandSlug={product.brand?.slug ?? ""}
          modelName={product.name}
        />
        <div className="absolute inset-x-3 top-3 flex items-center justify-between">
          <span className="rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-ink/70 backdrop-blur">
            {product.brand?.name ?? "موبي"}
          </span>
          {isSoldOut ? (
            <span className="rounded-full bg-ink px-2.5 py-1 text-[10px] font-bold text-white">
              نفد المخزون
            </span>
          ) : isLowStock ? (
            <span className="rounded-full bg-accent px-2.5 py-1 text-[10px] font-bold text-white">
              آخر {product.stock}
            </span>
          ) : null}
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-2.5 px-1.5 pb-1.5 pt-4">
        <h3 className="line-clamp-2 text-sm font-semibold leading-6 text-ink">
          <Link href={`/products/${product.slug}`} className="transition hover:text-accent">
            {product.name}
          </Link>
        </h3>

        {specs.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {specs.map(([key, value]) => (
              <span
                key={key}
                className="rounded-md bg-ink/[0.04] px-2 py-1 text-[10px] font-medium text-ink/55"
              >
                {key === "storage" ? value : `رام ${value}`}
              </span>
            ))}
          </div>
        ) : null}

        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <div>
            <p className="text-[10px] font-medium text-muted">السعر</p>
            <p className="text-base font-bold tracking-tight text-ink">
              {formatPrice(product.price)}
            </p>
          </div>
          <AddToCartButton
            productId={product.id}
            slug={product.slug}
            compact
            className="pb-0.5"
          />
        </div>
      </div>
    </motion.article>
  );
}
