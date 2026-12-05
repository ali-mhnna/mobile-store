"use client";

import { AnimatePresence } from "framer-motion";
import { ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { CartLine } from "@/components/cart/cart-line";
import { CartSummary } from "@/components/cart/cart-summary";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { buttonStyles } from "@/components/ui/button";
import { RowsSkeleton } from "@/components/ui/skeleton";
import { useCart } from "@/hooks/use-cart";
import { useRequireAuth } from "@/hooks/use-require-auth";
import { getErrorMessage } from "@/lib/errors";

export default function CartPage() {
  const { isReady } = useRequireAuth();
  const { cart, status, error, refetch, updateItem, removeItem } = useCart();
  const [pendingItemId, setPendingItemId] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  async function runItemAction(itemId: number, action: () => Promise<void>) {
    setPendingItemId(itemId);
    setActionError(null);

    try {
      await action();
    } catch (requestError) {
      setActionError(getErrorMessage(requestError));
    } finally {
      setPendingItemId(null);
    }
  }

  const items = cart?.items ?? [];
  const isEmpty = items.length === 0;

  return (
    <div className="container-page py-8 sm:py-10">
      <h1 className="text-3xl font-bold tracking-tight text-ink">سلة المشتريات</h1>
      <p className="mt-1.5 text-sm text-muted">راجع أجهزتك قبل إتمام الطلب.</p>

      <div className="mt-8">
        {!isReady ? <RowsSkeleton rows={2} /> : null}

        {isReady && status === "loading" && !cart ? <RowsSkeleton rows={2} /> : null}

        {isReady && status === "error" ? (
          <ErrorState message={error ?? "تعذّر تحميل السلة."} onRetry={refetch} />
        ) : null}

        {isReady && !isEmpty && cart ? (
          <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
            <div>
              {actionError ? (
                <p
                  className="mb-3 rounded-xl bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700"
                  role="alert"
                >
                  {actionError}
                </p>
              ) : null}

              <ul className="space-y-3">
                <AnimatePresence initial={false}>
                  {items.map((item) => (
                    <CartLine
                      key={item.id}
                      item={item}
                      isPending={pendingItemId === item.id}
                      onChangeQuantity={(quantity) =>
                        void runItemAction(item.id, () => updateItem(item.id, quantity))
                      }
                      onRemove={() =>
                        void runItemAction(item.id, () => removeItem(item.id))
                      }
                    />
                  ))}
                </AnimatePresence>
              </ul>

              <Link
                href="/products"
                className="mt-5 inline-flex text-sm font-semibold text-ink/60 transition hover:text-accent"
              >
                ← متابعة التسوق
              </Link>
            </div>

            <CartSummary totalPrice={cart.total_price} totalItems={cart.total_items}>
              <Link
                href="/checkout"
                className={buttonStyles({ size: "lg", className: "w-full" })}
              >
                إتمام الطلب
              </Link>
            </CartSummary>
          </div>
        ) : null}

        {isReady && status === "ready" && isEmpty ? (
          <EmptyState
            icon={ShoppingBag}
            title="سلتك فارغة"
            description="لم تُضف أي جهاز بعد. تصفّح أحدث الإصدارات وابدأ التسوق."
            action={
              <Link href="/products" className={buttonStyles({ size: "lg" })}>
                تسوّق الآن
              </Link>
            }
          />
        ) : null}
      </div>
    </div>
  );
}
