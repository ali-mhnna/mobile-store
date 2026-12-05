"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { Reveal } from "@/components/ui/reveal";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/ui/error-state";
import { SectionHeading } from "@/components/ui/section-heading";
import { useBrands } from "@/hooks/use-brands";
import { BRAND_ACCENTS, DEFAULT_BRAND_ACCENT } from "@/lib/constants";

export function BrandRail() {
  const { data: brands, isLoading, error, refetch } = useBrands();

  return (
    <section className="container-page mt-14">
      <SectionHeading
        eyebrow="تسوّق حسب العلامة"
        title="ثلاث علامات، اختيار واحد يناسبك"
        description="كل الأجهزة أصلية بضمان الوكيل، اختر العلامة وابدأ المقارنة."
      />

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {isLoading
          ? [0, 1, 2].map((index) => (
              <Skeleton key={index} className="h-32 w-full rounded-3xl" />
            ))
          : null}

        {error ? (
          <div className="sm:col-span-3">
            <ErrorState message={error} onRetry={refetch} />
          </div>
        ) : null}

        {brands?.map((brand, index) => {
          const accent = BRAND_ACCENTS[brand.slug] ?? DEFAULT_BRAND_ACCENT;

          return (
            <Reveal key={brand.id} delay={index * 0.06}>
              <Link
                href={`/products?brand=${brand.id}`}
                className="group relative flex h-32 flex-col justify-between overflow-hidden rounded-3xl p-5 text-paper transition-transform duration-500 hover:-translate-y-1"
                style={{
                  background: `linear-gradient(135deg, ${accent.from}, ${accent.to})`,
                }}
              >
                <span
                  className="absolute -end-6 -top-10 size-28 rounded-full blur-2xl transition-opacity duration-500 group-hover:opacity-90"
                  style={{ background: `${accent.glow}66` }}
                  aria-hidden
                />
                <div className="relative flex items-start justify-between">
                  <div>
                    <p className="text-lg font-bold">{brand.name}</p>
                    <p className="mt-0.5 text-[11px] text-white/50">
                      {brand.products_count
                        ? `${brand.products_count} أجهزة متاحة`
                        : "تصفّح الأجهزة"}
                    </p>
                  </div>
                  <span className="grid size-9 place-items-center rounded-full border border-white/15 bg-white/10 transition-transform duration-500 group-hover:-translate-x-1">
                    <ArrowLeft className="size-4" aria-hidden />
                  </span>
                </div>
                <span className="relative text-[10px] font-semibold uppercase tracking-[0.3em] text-white/40">
                  {brand.name}
                </span>
              </Link>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
