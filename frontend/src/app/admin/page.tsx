"use client";

import { AlertTriangle, Package, ShoppingCart, Timer, TrendingUp } from "lucide-react";
import Link from "next/link";

import { StatCard } from "@/components/admin/stat-card";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdminStats } from "@/hooks/use-admin";
import { formatPrice } from "@/lib/format";

export default function AdminDashboardPage() {
  const { data, isLoading, error, refetch } = useAdminStats();

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-ink">لوحة التحكم</h1>
        <p className="mt-1 text-xs text-muted">نظرة سريعة على أداء المتجر اليوم.</p>
      </header>

      {isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((index) => (
            <Skeleton key={index} className="h-32 rounded-3xl" />
          ))}
        </div>
      ) : null}

      {error ? <ErrorState message={error} onRetry={refetch} /> : null}

      {data ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="إجمالي المبيعات"
              value={formatPrice(data.total_revenue)}
              hint="الطلبات التي تم توصيلها فقط"
              icon={TrendingUp}
              tone="ink"
            />
            <StatCard
              label="إجمالي الطلبات"
              value={data.total_orders}
              hint={`${data.delivered_orders} طلب مكتمل`}
              icon={ShoppingCart}
              tone="sky"
            />
            <StatCard
              label="بانتظار المراجعة"
              value={data.pending_orders}
              hint="تحتاج تأكيداً هاتفياً"
              icon={Timer}
              tone="amber"
            />
            <StatCard
              label="قيد التوصيل"
              value={data.shipping_orders}
              hint="مع مندوبي التوصيل"
              icon={Package}
              tone="accent"
            />
          </div>

          <section className="rounded-3xl border border-line/70 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2 text-sm font-bold text-ink">
                  <AlertTriangle className="size-4 text-amber-500" aria-hidden />
                  مخزون منخفض
                </h2>
                <p className="mt-1 text-[11px] text-muted">
                  منتجات كميتها أقل من أو تساوي {data.low_stock_threshold} قطع.
                </p>
              </div>
              <Link
                href="/admin/products"
                className="text-[11px] font-semibold text-accent hover:underline"
              >
                إدارة المنتجات
              </Link>
            </div>

            {data.low_stock_products.length === 0 ? (
              <p className="mt-6 rounded-2xl bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-700">
                كل المنتجات بمخزون صحي.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-line/60">
                {data.low_stock_products.map((product) => (
                  <li
                    key={product.id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-ink">{product.name}</p>
                      <p className="mt-0.5 text-[10px] text-muted">
                        {product.brand?.name ?? "—"} · {formatPrice(product.price)}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold text-amber-700">
                      {product.stock} متبقية
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      ) : null}
    </div>
  );
}
