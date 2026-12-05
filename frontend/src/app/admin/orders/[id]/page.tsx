"use client";

import { ChevronRight, MapPin, Phone, User2 } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";

import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { ErrorState } from "@/components/ui/error-state";
import { Select } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdminOrder } from "@/hooks/use-admin";
import { ORDER_STATUS_META } from "@/lib/constants";
import { getErrorMessage } from "@/lib/errors";
import { formatDate, formatPrice } from "@/lib/format";
import { allowedTransitions } from "@/lib/orders";
import { adminApi } from "@/services/api/admin.api";
import type { OrderStatus } from "@/types/models";

export default function AdminOrderDetailPage() {
  const params = useParams<{ id: string }>();
  const orderId = Number(params?.id ?? 0);
  const { data: order, isLoading, error, refetch } = useAdminOrder(orderId);

  const [isUpdating, setIsUpdating] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  async function handleStatusChange(status: OrderStatus) {
    setIsUpdating(true);
    setNotice(null);

    try {
      await adminApi.updateOrderStatus(orderId, status);
      setNotice(`تم تحديث الحالة إلى «${ORDER_STATUS_META[status].label}».`);
      refetch();
    } catch (requestError) {
      setNotice(getErrorMessage(requestError));
    } finally {
      setIsUpdating(false);
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-3 w-32" />
        <Skeleton className="h-32 rounded-3xl" />
        <Skeleton className="h-64 rounded-3xl" />
      </div>
    );
  }

  if (error || !order) {
    return <ErrorState message={error ?? "لم نجد هذا الطلب."} onRetry={refetch} />;
  }

  const transitions = allowedTransitions(order.status);

  return (
    <div className="space-y-4">
      <Link
        href="/admin/orders"
        className="inline-flex items-center gap-1 text-xs font-semibold text-muted transition hover:text-ink"
      >
        <ChevronRight className="size-3.5" aria-hidden />
        كل الطلبات
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4 rounded-3xl border border-line/70 bg-white p-5">
        <div>
          <p className="text-[10px] text-muted">رقم الطلب</p>
          <h1 className="mt-1 text-2xl font-bold text-ink">{order.order_number}</h1>
          <p className="mt-1 text-[11px] text-muted">{formatDate(order.created_at)}</p>
        </div>

        <div className="flex flex-col items-end gap-2">
          <OrderStatusBadge status={order.status} />
          {transitions.length > 0 ? (
            <Select
              value=""
              disabled={isUpdating}
              onChange={(event) => void handleStatusChange(event.target.value as OrderStatus)}
              className="h-9 min-w-36 text-[11px]"
              aria-label="تحديث حالة الطلب"
            >
              <option value="" disabled>
                تغيير الحالة
              </option>
              {transitions.map((status) => (
                <option key={status} value={status}>
                  {ORDER_STATUS_META[status].label}
                </option>
              ))}
            </Select>
          ) : null}
        </div>
      </div>

      {notice ? (
        <p className="rounded-xl bg-paper px-4 py-2.5 text-xs font-medium text-ink/70" role="status">
          {notice}
        </p>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <section className="rounded-3xl border border-line/70 bg-white p-5">
          <h2 className="text-sm font-bold text-ink">الأجهزة</h2>
          <ul className="mt-4 divide-y divide-line/60">
            {order.items?.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-ink">
                    {item.product?.name ?? "منتج غير متاح"}
                  </p>
                  <p className="mt-0.5 text-[10px] text-muted">
                    {item.quantity} × {formatPrice(item.unit_price)}
                  </p>
                </div>
                <p className="shrink-0 text-xs font-bold text-ink">
                  {formatPrice(item.subtotal)}
                </p>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex items-center justify-between border-t border-line/60 pt-4">
            <span className="text-sm font-bold text-ink">الإجمالي</span>
            <span className="text-lg font-bold text-ink">{formatPrice(order.total_amount)}</span>
          </div>
        </section>

        <aside className="h-fit rounded-3xl border border-line/70 bg-white p-5">
          <h2 className="text-sm font-bold text-ink">بيانات العميل</h2>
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

          {order.user ? (
            <p className="mt-4 border-t border-line/60 pt-3 text-[10px] text-muted">
              {order.user.email}
            </p>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
