"use client";

import { Check, Plus, ShoppingBag } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button, type ButtonSize } from "@/components/ui/button";
import { getErrorMessage } from "@/lib/errors";
import { cn } from "@/lib/cn";
import { useAuthStore } from "@/stores/auth.store";
import { useCartStore } from "@/stores/cart.store";

interface AddToCartButtonProps {
  productId: number;
  slug: string;
  quantity?: number;
  size?: ButtonSize;
  compact?: boolean;
  className?: string;
}

export function AddToCartButton({
  productId,
  slug,
  quantity = 1,
  size = "md",
  compact = false,
  className,
}: AddToCartButtonProps) {
  const router = useRouter();
  const authStatus = useAuthStore((state) => state.status);
  const addItem = useCartStore((state) => state.addItem);
  const [isPending, setIsPending] = useState(false);
  const [isAdded, setIsAdded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleAdd() {
    if (authStatus !== "authenticated") {
      router.push(`/login?next=${encodeURIComponent(`/products/${slug}`)}`);
      return;
    }

    setIsPending(true);
    setError(null);

    try {
      await addItem(productId, quantity);
      setIsAdded(true);
      window.setTimeout(() => setIsAdded(false), 1800);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setIsPending(false);
    }
  }

  return (
    <div className={cn("flex flex-col items-end gap-1", className)}>
      <Button
        variant={compact ? "dark" : "primary"}
        size={size}
        isLoading={isPending}
        onClick={() => void handleAdd()}
        className={compact ? "size-10 rounded-full p-0" : undefined}
        aria-label={compact ? "أضف إلى السلة" : undefined}
      >
        {isAdded ? (
          <Check className={compact ? "size-4" : "size-4"} aria-hidden />
        ) : compact ? (
          <Plus className="size-4" aria-hidden />
        ) : (
          <ShoppingBag className="size-4" aria-hidden />
        )}
        {compact ? null : isAdded ? "تمت الإضافة" : "أضف إلى السلة"}
      </Button>
      {error ? (
        <p className="max-w-40 text-end text-[10px] font-medium leading-4 text-rose-600" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
