"use client";

import { PackageSearch, Search, X } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { ProductGrid } from "@/components/shop/product-grid";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Input, Select } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import { ProductGridSkeleton } from "@/components/ui/skeleton";
import { useBrands } from "@/hooks/use-brands";
import { useProducts } from "@/hooks/use-products";
import { cn } from "@/lib/cn";
import { SORT_OPTIONS } from "@/lib/constants";

const PER_PAGE = 9;

export function ProductsBrowser() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const brandId = Number(searchParams.get("brand")) || undefined;
  const search = searchParams.get("q") ?? "";
  const sort = searchParams.get("sort") ?? "latest";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);

  const { data, isLoading, error, refetch } = useProducts({
    brand_id: brandId,
    search: search || undefined,
    sort,
    page,
    per_page: PER_PAGE,
  });
  const { data: brands } = useBrands();

  const [term, setTerm] = useState(search);
  const [urlSearch, setUrlSearch] = useState(search);

  // Adjust state during render (React's recommended pattern) so the input
  // follows the URL when the user navigates back or clears the filters.
  if (search !== urlSearch) {
    setUrlSearch(search);
    setTerm(search);
  }

  const updateParams = useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());

      Object.entries(updates).forEach(([key, value]) => {
        if (value) {
          params.set(key, value);
        } else {
          params.delete(key);
        }
      });

      if (!("page" in updates)) {
        params.delete("page");
      }

      router.replace(`/products?${params.toString()}`, { scroll: false });
    },
    [router, searchParams],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (term.trim() !== search) {
        updateParams({ q: term.trim() || null });
      }
    }, 450);

    return () => window.clearTimeout(timer);
  }, [term, search, updateParams]);

  const hasFilters = Boolean(brandId || search);
  const products = data?.data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-3xl border border-line/70 bg-white/70 p-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute start-4 top-1/2 size-4 -translate-y-1/2 text-muted"
            aria-hidden
          />
          <Input
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="ابحث عن iPhone، Galaxy، Redmi..."
            className="border-transparent bg-paper/70 ps-11"
            aria-label="بحث في المنتجات"
          />
        </div>

        <div className="flex items-center gap-2">
          <Select
            value={sort}
            onChange={(event) => updateParams({ sort: event.target.value })}
            aria-label="ترتيب المنتجات"
            className="min-w-40 border-transparent bg-paper/70"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>

          {hasFilters ? (
            <button
              type="button"
              onClick={() => {
                setTerm("");
                updateParams({ q: null, brand: null });
              }}
              className="inline-flex h-11 items-center gap-1 rounded-full px-3 text-xs font-semibold text-muted transition hover:bg-ink/5 hover:text-ink"
            >
              <X className="size-3.5" aria-hidden />
              مسح
            </button>
          ) : null}
        </div>
      </div>

      <div className="hide-scrollbar flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => updateParams({ brand: null })}
          className={cn(
            "shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition",
            !brandId
              ? "bg-ink text-paper"
              : "border border-line bg-white/60 text-ink/60 hover:text-ink",
          )}
        >
          كل العلامات
        </button>
        {brands?.map((brand) => (
          <button
            key={brand.id}
            type="button"
            onClick={() => updateParams({ brand: String(brand.id) })}
            className={cn(
              "shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition",
              brandId === brand.id
                ? "bg-ink text-paper"
                : "border border-line bg-white/60 text-ink/60 hover:text-ink",
            )}
          >
            {brand.name}
          </button>
        ))}
      </div>

      {!isLoading && !error ? (
        <p className="text-xs font-medium text-muted">
          {data?.meta.total ?? 0} جهاز متاح
        </p>
      ) : null}

      {isLoading ? <ProductGridSkeleton count={PER_PAGE} /> : null}

      {error ? <ErrorState message={error} onRetry={refetch} /> : null}

      {!isLoading && !error && products.length === 0 ? (
        <EmptyState
          icon={PackageSearch}
          title="لا توجد نتائج مطابقة"
          description="جرّب كلمة بحث أخرى أو اختر علامة مختلفة."
        />
      ) : null}

      {products.length > 0 ? <ProductGrid products={products} /> : null}

      {data && data.meta.last_page > 1 ? (
        <Pagination
          meta={data.meta}
          onPageChange={(nextPage) =>
            updateParams({ page: nextPage > 1 ? String(nextPage) : null })
          }
        />
      ) : null}
    </div>
  );
}
