"use client";

import { Plus, Search, Tags } from "lucide-react";
import { useState } from "react";

import { BrandFormDialog } from "@/components/admin/brand-form-dialog";
import { BrandsTable } from "@/components/admin/brands-table";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Input } from "@/components/ui/input";
import { RowsSkeleton } from "@/components/ui/skeleton";
import { useAdminBrands } from "@/hooks/use-admin";
import { cn } from "@/lib/cn";
import { getErrorMessage } from "@/lib/errors";
import { adminApi } from "@/services/api/admin.api";
import type { Brand } from "@/types/models";

export default function AdminBrandsPage() {
  const [term, setTerm] = useState("");
  const [dialog, setDialog] = useState<{ open: boolean; brand: Brand | null }>({
    open: false,
    brand: null,
  });
  const [pendingBrandId, setPendingBrandId] = useState<number | null>(null);
  const [notice, setNotice] = useState<{ tone: "success" | "error"; message: string } | null>(
    null,
  );

  const { data, isLoading, error, refetch } = useAdminBrands();

  const needle = term.trim().toLowerCase();
  const brands = (data ?? []).filter(
    (brand) =>
      !needle ||
      brand.name.toLowerCase().includes(needle) ||
      brand.slug.toLowerCase().includes(needle),
  );

  function handleSaved(saved: Brand, mode: "create" | "update") {
    setDialog({ open: false, brand: null });
    setNotice({
      tone: "success",
      message:
        mode === "create" ? `تمت إضافة «${saved.name}» إلى العلامات.` : `تم تحديث «${saved.name}».`,
    });
    refetch();
  }

  async function handleDelete(brand: Brand) {
    setPendingBrandId(brand.id);
    setNotice(null);

    try {
      await adminApi.deleteBrand(brand.id);
      setNotice({ tone: "success", message: `تم حذف «${brand.name}».` });
      refetch();
    } catch (requestError) {
      setNotice({ tone: "error", message: getErrorMessage(requestError) });
    } finally {
      setPendingBrandId(null);
    }
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">العلامات التجارية</h1>
          <p className="mt-1 text-xs text-muted">
            أضف العلامات التي تبيعها لتظهر في نموذج إضافة المنتج وفي فلاتر المتجر.
          </p>
        </div>

        <Button
          size="sm"
          onClick={() => setDialog({ open: true, brand: null })}
          className="shrink-0"
        >
          <Plus className="size-4" aria-hidden />
          إضافة علامة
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
          placeholder="ابحث باسم العلامة..."
          className="ps-11"
          aria-label="بحث في العلامات التجارية"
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

      {isLoading ? <RowsSkeleton rows={3} /> : null}

      {error ? <ErrorState message={error} onRetry={refetch} /> : null}

      {!isLoading && !error && brands.length === 0 ? (
        <EmptyState
          icon={Tags}
          title={needle ? "لا توجد علامة مطابقة" : "لا توجد علامات بعد"}
          description={
            needle
              ? "جرّب كلمة بحث أخرى."
              : "ابدأ بإضافة علامة تجارية لتتمكن من إسناد المنتجات إليها."
          }
          action={
            needle ? undefined : (
              <Button size="sm" onClick={() => setDialog({ open: true, brand: null })}>
                <Plus className="size-4" aria-hidden />
                إضافة علامة
              </Button>
            )
          }
        />
      ) : null}

      {brands.length > 0 ? (
        <BrandsTable
          brands={brands}
          pendingBrandId={pendingBrandId}
          onEdit={(brand) => setDialog({ open: true, brand })}
          onDelete={(brand) => void handleDelete(brand)}
        />
      ) : null}

      <p className="text-[10px] leading-5 text-muted">
        ملاحظة: حذف علامة يحذف منتجاتها غير المرتبطة بطلبات. إذا ظهرت منتجات العلامة في طلبات
        سابقة فسيُرفض الحذف، ويمكنك إبقاء العلامة وإيقاف منتجاتها عن العرض.
      </p>

      <BrandFormDialog
        open={dialog.open}
        brand={dialog.brand}
        onClose={() => setDialog({ open: false, brand: null })}
        onSaved={handleSaved}
      />
    </div>
  );
}
