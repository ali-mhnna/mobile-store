"use client";

import { PackageSearch } from "lucide-react";

import { ProductGrid } from "@/components/shop/product-grid";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { ProductGridSkeleton } from "@/components/ui/skeleton";
import { useProducts } from "@/hooks/use-products";

export function FeaturedProducts() {
  const { data, isLoading, error, refetch } = useProducts({
    per_page: 6,
    sort: "latest",
  });

  return (
    <section className="container-page mt-14">
      <SectionHeading
        eyebrow="مختارات المتجر"
        title="الأكثر طلباً هذا الأسبوع"
        description="أجهزة مختارة بعناية من أحدث إصدارات 2026."
        action={{ href: "/products", label: "كل الأجهزة" }}
      />

      <div className="mt-6">
        {isLoading ? <ProductGridSkeleton count={6} /> : null}

        {error ? <ErrorState message={error} onRetry={refetch} /> : null}

        {!isLoading && !error && data && data.data.length === 0 ? (
          <EmptyState
            icon={PackageSearch}
            title="لا توجد أجهزة متاحة الآن"
            description="نحدّث المخزون باستمرار، عد قريباً لاكتشاف الإصدارات الجديدة."
          />
        ) : null}

        {data && data.data.length > 0 ? (
          <Reveal>
            <ProductGrid products={data.data} />
          </Reveal>
        ) : null}
      </div>
    </section>
  );
}
