import Link from "next/link";

import { BrandRail } from "@/components/shop/brand-rail";
import { FeaturedProducts } from "@/components/shop/featured-products";
import { Hero } from "@/components/shop/hero";
import { ValueProps } from "@/components/shop/value-props";
import { buttonStyles } from "@/components/ui/button";

export default function HomePage() {
  return (
    <div className="pb-2">
      <Hero />
      <ValueProps />
      <BrandRail />
      <FeaturedProducts />

      <section className="container-page mt-16">
        <div className="relative overflow-hidden rounded-[2rem] bg-paper-deep px-6 py-12 text-center sm:px-12">
          <div
            className="pointer-events-none absolute -end-16 -top-16 size-64 rounded-full bg-accent/15 blur-3xl"
            aria-hidden
          />
          <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-accent">
            جاهز للتوصيل
          </p>
          <h2 className="mx-auto mt-3 max-w-xl text-2xl font-bold leading-snug text-ink sm:text-3xl">
            اطلب جهازك اليوم، وافحصه قبل أن تدفع.
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-muted">
            لا حاجة لبطاقة بنكية — تدفع نقداً عند استلام الطلب بعد التأكد من الجهاز
            وملحقاته.
          </p>
          <Link href="/products" className={buttonStyles({ size: "lg", className: "mt-7" })}>
            ابدأ التسوق
          </Link>
        </div>
      </section>
    </div>
  );
}
