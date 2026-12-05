"use client";

import {
  BadgeCheck,
  ChevronLeft,
  PackageCheck,
  ShieldCheck,
  Truck,
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";

import { AddToCartButton } from "@/components/cart/add-to-cart-button";
import { DeviceArtwork } from "@/components/shop/device-artwork";
import { ProductCard } from "@/components/shop/product-card";
import { QuantityStepper } from "@/components/shop/quantity-stepper";
import { ErrorState } from "@/components/ui/error-state";
import { SectionHeading } from "@/components/ui/section-heading";
import { Skeleton } from "@/components/ui/skeleton";
import { useProduct } from "@/hooks/use-product";
import { useProducts } from "@/hooks/use-products";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/types/models";

const SPEC_LABELS: Record<string, string> = {
  ram: "الذاكرة العشوائية",
  storage: "سعة التخزين",
  color: "اللون",
  screen: "الشاشة",
  camera: "الكاميرا",
  battery: "البطارية",
};

export default function ProductPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug ?? "";
  const { data: product, isLoading, error, refetch } = useProduct(slug);
  const [quantity, setQuantity] = useState(1);

  if (isLoading) {
    return <ProductDetailSkeleton />;
  }

  if (error || !product) {
    return (
      <div className="container-page py-16">
        <ErrorState
          message={error ?? "لم نجد هذا الجهاز، ربما تم حذفه أو إيقافه."}
          onRetry={refetch}
        />
        <div className="mt-6 text-center">
          <Link href="/products" className="text-sm font-semibold text-accent hover:underline">
            العودة إلى المتجر
          </Link>
        </div>
      </div>
    );
  }

  const specs = Object.entries(product.specs ?? {});

  return (
    <div className="container-page py-6 sm:py-10">
      <nav className="flex items-center gap-1.5 text-[11px] font-medium text-muted">
        <Link href="/" className="transition hover:text-ink">
          الرئيسية
        </Link>
        <ChevronLeft className="size-3" aria-hidden />
        <Link href="/products" className="transition hover:text-ink">
          المتجر
        </Link>
        <ChevronLeft className="size-3" aria-hidden />
        <span className="line-clamp-1 text-ink/70">{product.name}</span>
      </nav>

      <div className="mt-5 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <DeviceArtwork
            image={product.image}
            brandName={product.brand?.name ?? "Mobi"}
            brandSlug={product.brand?.slug ?? ""}
            modelName={product.name}
            priority
            sizes="(min-width: 1024px) 48vw, 92vw"
            className="aspect-square rounded-[2rem] sm:aspect-[4/3] lg:aspect-square"
          />
          <div className="mt-3 grid grid-cols-3 gap-3">
            {[
              { icon: ShieldCheck, label: "ضمان 12 شهر" },
              { icon: Truck, label: "توصيل 48 ساعة" },
              { icon: BadgeCheck, label: "فحص قبل الدفع" },
            ].map((item) => (
              <div
                key={item.label}
                className="flex flex-col items-center gap-1.5 rounded-2xl border border-line/70 bg-white/60 px-2 py-3 text-center"
              >
                <item.icon className="size-4 text-ink/60" aria-hidden />
                <span className="text-[10px] font-semibold text-ink/60">{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-ink px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-paper">
              {product.brand?.name ?? "موبي"}
            </span>
            {product.stock > 0 ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-bold text-emerald-700">
                <span className="size-1.5 rounded-full bg-emerald-500" />
                متوفر ({product.stock} قطعة)
              </span>
            ) : (
              <span className="rounded-full bg-rose-50 px-3 py-1 text-[10px] font-bold text-rose-700">
                نفد المخزون
              </span>
            )}
          </div>

          <h1 className="mt-4 text-3xl font-bold leading-snug tracking-tight text-ink sm:text-4xl">
            {product.name}
          </h1>

          <p className="mt-3 text-sm leading-7 text-muted">{product.description}</p>

          <div className="mt-6 flex items-end justify-between gap-4 border-y border-line/70 py-5">
            <div>
              <p className="text-[11px] font-medium text-muted">السعر النهائي</p>
              <p className="mt-1 text-3xl font-bold tracking-tight text-ink">
                {formatPrice(product.price)}
              </p>
            </div>
            <p className="rounded-xl bg-accent-soft px-3 py-2 text-[11px] font-bold text-accent-ink">
              الدفع عند الاستلام
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <QuantityStepper
              value={quantity}
              onChange={setQuantity}
              max={Math.min(99, product.stock)}
              disabled={product.stock === 0}
            />
            <div className="flex-1 min-w-40">
              <AddToCartButton
                productId={product.id}
                slug={product.slug}
                quantity={quantity}
                size="lg"
                className="w-full [&>button]:w-full"
              />
            </div>
          </div>

          <div className="mt-5 flex items-start gap-3 rounded-2xl border border-line/70 bg-white/70 p-4">
            <PackageCheck className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
            <p className="text-xs leading-6 text-ink/65">
              اطلب الآن وادفع نقداً عند الاستلام. يمكنك فحص الجهاز والتأكد من
              ملحقاته قبل الدفع، مع إمكانية الإلغاء مجاناً قبل الشحن.
            </p>
          </div>

          {specs.length > 0 ? (
            <div className="mt-8">
              <h2 className="text-sm font-bold text-ink">المواصفات</h2>
              <dl className="mt-3 overflow-hidden rounded-2xl border border-line/70 bg-white/70">
                {specs.map(([key, value], index) => (
                  <div
                    key={key}
                    className={`flex items-center justify-between gap-4 px-4 py-3 text-xs ${
                      index > 0 ? "border-t border-line/60" : ""
                    }`}
                  >
                    <dt className="font-medium text-muted">{SPEC_LABELS[key] ?? key}</dt>
                    <dd className="font-semibold text-ink">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}
        </div>
      </div>

      <RelatedProducts brandId={product.brand_id} excludeSlug={product.slug} />
    </div>
  );
}

function RelatedProducts({
  brandId,
  excludeSlug,
}: {
  brandId: number;
  excludeSlug: string;
}) {
  const { data } = useProducts({ brand_id: brandId, per_page: 4 });
  const related = (data?.data ?? []).filter((item) => item.slug !== excludeSlug).slice(0, 3);

  if (related.length === 0) {
    return null;
  }

  return (
    <section className="mt-16">
      <SectionHeading eyebrow="من نفس العلامة" title="قد يعجبك أيضاً" />
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {related.map((item: Product) => (
          <ProductCard key={item.id} product={item} />
        ))}
      </div>
    </section>
  );
}

function ProductDetailSkeleton() {
  return (
    <div className="container-page py-10">
      <Skeleton className="h-3 w-52" />
      <div className="mt-5 grid gap-8 lg:grid-cols-2 lg:gap-12">
        <Skeleton className="aspect-square w-full rounded-[2rem]" />
        <div className="space-y-4">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-10 w-4/5" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-16 w-52" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-24 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  );
}
