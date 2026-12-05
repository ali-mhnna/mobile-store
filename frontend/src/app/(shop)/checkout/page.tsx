"use client";

import { ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { CartSummary } from "@/components/cart/cart-summary";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { OrderConfirmed } from "@/components/checkout/order-confirmed";
import { buttonStyles } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { RowsSkeleton, Skeleton } from "@/components/ui/skeleton";
import { useCart } from "@/hooks/use-cart";
import { useRequireAuth } from "@/hooks/use-require-auth";
import { useCartStore } from "@/stores/cart.store";
import type { Order } from "@/types/models";

export default function CheckoutPage() {
  const { isReady, user } = useRequireAuth();
  const { cart, status, error, refetch } = useCart();
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);

  function handleCreated(order: Order) {
    setCreatedOrder(order);
    void useCartStore.getState().load();
  }

  if (createdOrder) {
    return (
      <div className="container-page py-12">
        <OrderConfirmed order={createdOrder} />
      </div>
    );
  }

  const isEmpty = !cart || cart.items.length === 0;

  return (
    <div className="container-page py-8 sm:py-10">
      <h1 className="text-3xl font-bold tracking-tight text-ink">إتمام الطلب</h1>
      <p className="mt-1.5 text-sm text-muted">خطوة واحدة فقط وسنوصل جهازك إليك.</p>

      <div className="mt-8">
        {!isReady ? <RowsSkeleton rows={2} /> : null}

        {isReady && status === "loading" && !cart ? (
          <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
            <Skeleton className="h-96 rounded-3xl" />
            <Skeleton className="h-64 rounded-3xl" />
          </div>
        ) : null}

        {isReady && status === "error" ? (
          <ErrorState message={error ?? "تعذّر تحميل السلة."} onRetry={refetch} />
        ) : null}

        {isReady && status !== "error" && isEmpty ? (
          <EmptyState
            icon={ShoppingBag}
            title="لا يوجد ما يمكن طلبه"
            description="سلتك فارغة، أضف جهازاً أولاً ثم أكمل الطلب."
            action={
              <Link href="/products" className={buttonStyles({ size: "lg" })}>
                تصفّح الأجهزة
              </Link>
            }
          />
        ) : null}

        {isReady && !isEmpty && cart ? (
          <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
            <CheckoutForm user={user} onCreated={handleCreated} />
            <CartSummary totalPrice={cart.total_price} totalItems={cart.total_items}>
              <div className="rounded-xl bg-ink px-4 py-3 text-center text-xs font-bold text-paper">
                الدفع عند الاستلام
              </div>
            </CartSummary>
          </div>
        ) : null}
      </div>
    </div>
  );
}
