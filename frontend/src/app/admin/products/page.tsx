"use client";

import { PackageSearch, Plus, Search } from "lucide-react";
import { useEffect, useState } from "react";

import { ProductFormDialog } from "@/components/admin/product-form-dialog";
import { ProductsTable } from "@/components/admin/products-table";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Input } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import { RowsSkeleton } from "@/components/ui/skeleton";
import { useAdminProducts } from "@/hooks/use-admin";
import { useBrands } from "@/hooks/use-brands";
import { cn } from "@/lib/cn";
import { getErrorMessage } from "@/lib/errors";
import { adminApi } from "@/services/api/admin.api";
import type { Product } from "@/types/models";

export default function AdminProductsPage() {
  const [term, setTerm] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState<{ open: boolean; product: Product | null }>({
    open: false,
    product: null,
  });
  const [pendingProductId, setPendingProductId] = useState<number | null>(null);
  const [notice, setNotice] = useState<{ tone: "success" | "error"; message: string } | null>(
    null,
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(term.trim());
      setPage(1);
    }, 400);

    return () => window.clearTimeout(timer);
  }, [term]);

  const { data, isLoading, error, refetch } = useAdminProducts({ search, page });
  const { data: brands } = useBrands();
  const products = data?.data ?? [];

  function handleSaved(saved: Product, mode: "create" | "update") {
    setDialog({ open: false, product: null });
    setNotice({
      tone: "success",
      message:
        mode === "create" ? `تمت إضافة «${saved.name}» إلى المتجر.` : `تم تحديث «${saved.name}».`,
    });
    refetch();
  }

  async function handleDelete(product: Product) {
    setPendingProductId(product.id);
    setNotice(null);

    try {
      await adminApi.deleteProduct(product.id);
      setNotice({ tone: "success", message: `تم حذف «${product.name}».` });
      refetch();
    } catch (requestError) {
      setNotice({ tone: "error", message: getErrorMessage(requestError) });
    } finally {
      setPendingProductId(null);
    }
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">المنتجات</h1>
          <p className="mt-1 text-xs text-muted">
            أضف أجهزة جديدة، عدّل الأسعار والمخزون والصور، أو أوقف منتجاً عن العرض.
          </p>
        </div>

        <Button
          size="sm"
          onClick={() => setDialog({ open: true, product: null })}
          className="shrink-0"
        >
          <Plus className="size-4" aria-hidden />
          إضافة منتج
        </Button>
      </header>

      <div className="relative max-w-md">
        <Search
          className="pointer-events-none absolute start-4 top-1/2 size-4 -translate-y-1/2 text-muted"
          aria-hidden
        />
        <Input
          value={term}
          onChange={(event) => setTerm(event.target.value)}
          placeholder="ابحث باسم المنتج..."
          className="ps-11"
          aria-label="بحث في المنتجات"
        />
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

      {!isLoading && !error && products.length === 0 ? (
        <EmptyState
          icon={PackageSearch}
          title="لا توجد منتجات"
          description={
            search
              ? "جرّب كلمة بحث أخرى."
              : "ابدأ بإضافة أول جهاز إلى كتالوج المتجر."
          }
          action={
            <Button size="sm" onClick={() => setDialog({ open: true, product: null })}>
              <Plus className="size-4" aria-hidden />
              إضافة منتج
            </Button>
          }
        />
      ) : null}

      {products.length > 0 ? (
        <ProductsTable
          products={products}
          pendingProductId={pendingProductId}
          onEdit={(product) => setDialog({ open: true, product })}
          onDelete={(product) => void handleDelete(product)}
        />
      ) : null}

      {data && data.meta.last_page > 1 ? (
        <Pagination meta={data.meta} onPageChange={setPage} />
      ) : null}

      <p className="text-[10px] leading-5 text-muted">
        ملاحظة: لا يمكن حذف منتج ورد في طلبات سابقة؛ أوقفه عن العرض بدلاً من ذلك للحفاظ على
        سجل الطلبات.
      </p>

      <ProductFormDialog
        open={dialog.open}
        product={dialog.product}
        brands={brands ?? []}
        onClose={() => setDialog({ open: false, product: null })}
        onSaved={handleSaved}
      />
    </div>
  );
}
