"use client";

import { ChevronRight, Package, Phone, MapPin, User2 } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";

import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { OrderTimeline } from "@/components/orders/order-timeline";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useOrder } from "@/hooks/use-orders";
import { useRequireAuth } from "@/hooks/use-require-auth";
import { getErrorMessage } from "@/lib/errors";
import { canCustomerCancel } from "@/lib/orders";
import { formatDate, formatPrice } from "@/lib/format";
import { ordersApi } from "@/services/api/orders.api";

export default function OrderDetailPage() {
  const params = useParams<{ id: string }>();
  const orderId = Number(params?.id ?? 0);
  const { isReady } = useRequireAuth();
  const { data: order, isLoading, error, refetch } = useOrder(orderId);

  const [isConfirming, setIsConfirming] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);

  async function handleCancel() {
    setIsCancelling(true);
    setCancelError(null);

    try {
      await ordersApi.cancel(orderId);
      setIsConfirming(false);
      refetch();
    } catch (requestError) {
      setCancelError(getErrorMessage(requestError));
    } finally {
      setIsCancelling(false);
    }
  }

  if (!isReady || isLoading) {
    return (
      <div className="container-page space-y-4 py-10">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-40 w-full rounded-3xl" />
        <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
          <Skeleton className="h-64 rounded-3xl" />
          <Skeleton className="h-64 rounded-3xl" />
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="container-page py-16">
        <ErrorState message={error ?? "لم نجد هذا الطلب."} onRetry={refetch} />
      </div>
    );
  }

  return (
    <div className="container-page py-8 sm:py-10">
      <Link
        href="/orders"
        className="inline-flex items-center gap-1 text-xs font-semibold text-muted transition hover:text-ink"
      >
        <ChevronRight className="size-3.5" aria-hidden />
        كل الطلبات
      </Link>

      <div className="mt-4 rounded-[2rem] border border-line/70 bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-medium text-muted">رقم الطلب</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink">
              {order.order_number}
            </h1>
            <p className="mt-1 text-[11px] text-muted">
              تم الطلب في {formatDate(order.created_at)}
            </p>
          </div>
          <OrderStatusBadge status={order.status} className="px-3 py-1.5 text-[11px]" />
        </div>

        <div className="mt-6 border-t border-line/60 pt-6">
          <OrderTimeline status={order.status} />
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_340px]">
        <section className="rounded-3xl border border-line/70 bg-white p-5">
          <h2 className="text-sm font-bold text-ink">أجهزة الطلب</h2>

          <ul className="mt-4 divide-y divide-line/60">
            {order.items?.map((item) => (
              <li key={item.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-paper text-ink/30">
                  <Package className="size-5" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/products/${item.product?.slug ?? ""}`}
                    className="line-clamp-2 text-xs font-semibold leading-5 text-ink hover:text-accent"
                  >
                    {item.product?.name ?? "منتج غير متاح"}
                  </Link>
                  <p className="mt-1 text-[10px] text-muted">
                    {item.quantity} × {formatPrice(item.unit_price)}
                  </p>
                </div>
                <p className="text-xs font-bold text-ink">{formatPrice(item.subtotal)}</p>
              </li>
            ))}
          </ul>

          <div className="mt-5 flex items-center justify-between border-t border-line/60 pt-4">
            <span className="text-sm font-bold text-ink">الإجمالي</span>
            <span className="text-lg font-bold text-ink">{formatPrice(order.total_amount)}</span>
          </div>
          <p className="mt-2 text-[10px] text-muted">
            الدفع عند الاستلام — الأسعار محفوظة وقت الطلب.
          </p>
        </section>

        <aside className="h-fit space-y-4">
          <div className="rounded-3xl border border-line/70 bg-white p-5">
            <h2 className="text-sm font-bold text-ink">بيانات التوصيل</h2>
            <dl className="mt-4 space-y-3 text-xs">
              <div className="flex items-start gap-2.5">
                <User2 className="mt-0.5 size-4 shrink-0 text-ink/35" aria-hidden />
                <div>
                  <dt className="text-[10px] text-muted">الاسم</dt>
                  <dd className="mt-0.5 font-semibold text-ink">{order.full_name}</dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Phone className="mt-0.5 size-4 shrink-0 text-ink/35" aria-hidden />
                <div>
                  <dt className="text-[10px] text-muted">الهاتف</dt>
                  <dd className="mt-0.5 font-semibold text-ink" dir="ltr">
                    {order.phone}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0 text-ink/35" aria-hidden />
                <div>
                  <dt className="text-[10px] text-muted">العنوان</dt>
                  <dd className="mt-0.5 font-semibold leading-5 text-ink">
                    {order.city} — {order.address}
                  </dd>
                </div>
              </div>
            </dl>

            {order.notes ? (
              <p className="mt-4 rounded-xl bg-paper/80 px-3 py-2.5 text-[11px] leading-5 text-muted">
                {order.notes}
              </p>
            ) : null}
          </div>

          {canCustomerCancel(order.status) ? (
            <div className="rounded-3xl border border-line/70 bg-white p-5">
              <h2 className="text-sm font-bold text-ink">إلغاء الطلب</h2>
              <p className="mt-1 text-[11px] leading-5 text-muted">
                يمكن الإلغاء مجاناً قبل أن يبدأ التوصيل.
              </p>

              {cancelError ? (
                <p className="mt-3 text-[11px] font-medium text-rose-600" role="alert">
                  {cancelError}
                </p>
              ) : null}

              {isConfirming ? (
                <div className="mt-3 flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 border-rose-200 text-rose-700 hover:bg-rose-50"
                    isLoading={isCancelling}
                    onClick={() => void handleCancel()}
                  >
                    تأكيد الإلغاء
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="flex-1"
                    onClick={() => setIsConfirming(false)}
                  >
                    تراجع
                  </Button>
                </div>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-3 w-full"
                  onClick={() => setIsConfirming(true)}
                >
                  إلغاء الطلب
                </Button>
              )}
            </div>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
