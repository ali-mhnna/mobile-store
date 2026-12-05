"use client";

import { PackageOpen } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { OrderCard } from "@/components/orders/order-card";
import { buttonStyles } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Pagination } from "@/components/ui/pagination";
import { RowsSkeleton } from "@/components/ui/skeleton";
import { useOrders } from "@/hooks/use-orders";
import { useRequireAuth } from "@/hooks/use-require-auth";

export default function OrdersPage() {
  const { isReady } = useRequireAuth();
  const [page, setPage] = useState(1);
  const { data, isLoading, error, refetch } = useOrders(page);

  const orders = data?.data ?? [];

  return (
    <div className="container-page py-8 sm:py-10">
      <h1 className="text-3xl font-bold tracking-tight text-ink">طلباتي</h1>
      <p className="mt-1.5 text-sm text-muted">تابع حالة طلباتك وأعد شراء أجهزتك.</p>

      <div className="mt-8 space-y-4">
        {!isReady || isLoading ? <RowsSkeleton rows={3} /> : null}

        {error ? <ErrorState message={error} onRetry={refetch} /> : null}

        {!isLoading && !error && orders.length === 0 ? (
          <EmptyState
            icon={PackageOpen}
            title="لا توجد طلبات بعد"
            description="عند إتمام أول طلب سيظهر هنا مع حالته وتفاصيله."
            action={
              <Link href="/products" className={buttonStyles({ size: "lg" })}>
                ابدأ التسوق
              </Link>
            }
          />
        ) : null}

        {orders.map((order) => (
          <OrderCard key={order.id} order={order} />
        ))}

        {data && data.meta.last_page > 1 ? (
          <Pagination meta={data.meta} onPageChange={setPage} />
        ) : null}
      </div>
    </div>
  );
}
