import type { Metadata } from "next";
import { Suspense } from "react";

import { ProductsBrowser } from "@/components/shop/products-browser";
import { ProductGridSkeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "كل الأجهزة",
  description: "تصفّح هواتف آيفون وسامسونج وشاومي المتاحة الآن مع الدفع عند الاستلام.",
};

export default function ProductsPage() {
  return (
    <div className="container-page py-8 sm:py-10">
      <header className="max-w-2xl">
        <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-accent">
          المتجر
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          اختر جهازك القادم
        </h1>
        <p className="mt-3 text-sm leading-7 text-muted">
          كل الأجهزة أصلية بضمان 12 شهراً، والدفع عند الاستلام بعد الفحص.
        </p>
      </header>

      <div className="mt-8">
        <Suspense fallback={<ProductGridSkeleton count={6} />}>
          <ProductsBrowser />
        </Suspense>
      </div>
    </div>
  );
}
