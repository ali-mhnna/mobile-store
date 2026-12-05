"use client";

import { Inbox } from "lucide-react";
import { useState } from "react";

import { OrdersTable } from "@/components/admin/orders-table";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Pagination } from "@/components/ui/pagination";
import { RowsSkeleton } from "@/components/ui/skeleton";
import { useAdminOrders } from "@/hooks/use-admin";
import { cn } from "@/lib/cn";
import { ORDER_STATUS_META } from "@/lib/constants";
import { getErrorMessage } from "@/lib/errors";
import { adminApi } from "@/services/api/admin.api";
import type { OrderStatus } from "@/types/models";

const FILTERS: { value: OrderStatus | "all"; label: string }[] = [
  { value: "all", label: "الكل" },
  ...(Object.keys(ORDER_STATUS_META) as OrderStatus[]).map((status) => ({
    value: status,
    label: ORDER_STATUS_META[status].label,
  })),
];

export default function AdminOrdersPage() {
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");
  const [page, setPage] = useState(1);
  const [pendingOrderId, setPendingOrderId] = useState<number | null>(null);
  const [notice, setNotice] = useState<{ tone: "success" | "error"; message: string } | null>(
    null,
  );

  const { data, isLoading, error, refetch } = useAdminOrders({
    status: statusFilter === "all" ? undefined : statusFilter,
    page,
  });

  async function handleStatusChange(orderId: number, status: OrderStatus) {
    setPendingOrderId(orderId);
    setNotice(null);

    try {
      await adminApi.updateOrderStatus(orderId, status);
      setNotice({
        tone: "success",
        message: `تم تحديث الطلب إلى «${ORDER_STATUS_META[status].label}».`,
      });
      refetch();
    } catch (requestError) {
      setNotice({ tone: "error", message: getErrorMessage(requestError) });
    } finally {
      setPendingOrderId(null);
    }
  }

  const orders = data?.data ?? [];

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-ink">إدارة الطلبات</h1>
        <p className="mt-1 text-xs text-muted">
          تأكيد الطلبات، تحديث حالة التوصيل، وإلغاء الطلبات عند الحاجة.
        </p>
      </header>

      <div className="hide-scrollbar flex gap-1.5 overflow-x-auto">
        {FILTERS.map((filter) => (
          <button
            key={filter.value}
            type="button"
            onClick={() => {
              setStatusFilter(filter.value);
              setPage(1);
            }}
            className={cn(
              "shrink-0 rounded-full px-3.5 py-2 text-[11px] font-semibold transition",
              statusFilter === filter.value
                ? "bg-ink text-paper"
                : "border border-line bg-white/60 text-ink/55 hover:text-ink",
            )}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {notice ? (
        <p
          className={cn(
            "rounded-xl px-4 py-2.5 text-xs font-medium",
            notice.tone === "success"
              ? "bg-emerald-50 text-emerald-700"
              : "bg-rose-50 text-rose-700",
          )}
          role="status"
        >
          {notice.message}
        </p>
      ) : null}

      {isLoading ? <RowsSkeleton rows={4} /> : null}

      {error ? <ErrorState message={error} onRetry={refetch} /> : null}

      {!isLoading && !error && orders.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title="لا توجد طلبات"
          description="لم تصل طلبات مطابقة للفلتر الحالي بعد."
        />
      ) : null}

      {orders.length > 0 ? (
        <OrdersTable
          orders={orders}
          pendingOrderId={pendingOrderId}
          onStatusChange={(orderId, status) => void handleStatusChange(orderId, status)}
        />
      ) : null}

      {data && data.meta.last_page > 1 ? (
        <Pagination meta={data.meta} onPageChange={setPage} />
      ) : null}

      <p className="text-[10px] leading-5 text-muted">
        ملاحظة: خصم المخزون يتم عند تحويل الطلب إلى «قيد التوصيل»، ويُعاد المخزون
        تلقائياً إذا تم إلغاء طلب قيد التوصيل.
      </p>
    </div>
  );
}
