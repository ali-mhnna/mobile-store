"use client";

import { ImagePlus, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input, Select, Textarea } from "@/components/ui/input";
import { cn } from "@/lib/cn";
import { getErrorMessage, getFieldErrors } from "@/lib/errors";
import { adminApi } from "@/services/api/admin.api";
import type { Brand, Product } from "@/types/models";

const SPEC_FIELDS = [
  { key: "ram", label: "الذاكرة العشوائية", placeholder: "8GB" },
  { key: "storage", label: "سعة التخزين", placeholder: "256GB" },
  { key: "color", label: "اللون", placeholder: "Titanium Gray" },
  { key: "screen", label: "الشاشة", placeholder: "6.1 inch" },
  { key: "camera", label: "الكاميرا", placeholder: "48MP" },
  { key: "battery", label: "البطارية", placeholder: "3349 mAh" },
] as const;

type SpecKey = (typeof SPEC_FIELDS)[number]["key"];
type SpecsState = Record<SpecKey, string>;

const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

interface ProductFormDialogProps {
  open: boolean;
  /** null creates a new product; a product edits it. */
  product: Product | null;
  brands: Brand[];
  onClose: () => void;
  onSaved: (product: Product, mode: "create" | "update") => void;
}

/**
 * The form is keyed by product id so opening it for another product mounts a
 * fresh form with the right initial values instead of syncing state in effects.
 */
export function ProductFormDialog({
  open,
  product,
  brands,
  onClose,
  onSaved,
}: ProductFormDialogProps) {
  if (!open) {
    return null;
  }

  return (
    <ProductForm
      key={product?.id ?? "new"}
      product={product}
      brands={brands}
      onClose={onClose}
      onSaved={onSaved}
    />
  );
}

function ProductForm({
  product,
  brands,
  onClose,
  onSaved,
}: Omit<ProductFormDialogProps, "open">) {
  const isEditing = product !== null;

  const [name, setName] = useState(product?.name ?? "");
  const [brandId, setBrandId] = useState(product ? String(product.brand_id) : "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [price, setPrice] = useState(product ? String(product.price) : "");
  const [stock, setStock] = useState(product ? String(product.stock) : "");
  const [specs, setSpecs] = useState<SpecsState>(() => ({
    ram: product?.specs?.ram ?? "",
    storage: product?.specs?.storage ?? "",
    color: product?.specs?.color ?? "",
    screen: product?.specs?.screen ?? "",
    camera: product?.specs?.camera ?? "",
    battery: product?.specs?.battery ?? "",
  }));
  const [isActive, setIsActive] = useState(product?.is_active ?? true);
  const [file, setFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const objectUrlRef = useRef<string | null>(null);

  useEffect(
    () => () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    },
    [],
  );

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isSubmitting) {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isSubmitting, onClose]);

  const preview = filePreview ?? product?.image ?? null;

  function handleFileChange(selected: File | null) {
    setErrors((current) => ({ ...current, image: "" }));

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }

    if (!selected) {
      setFile(null);
      setFilePreview(null);
      return;
    }

    if (!ALLOWED_IMAGE_TYPES.includes(selected.type)) {
      setFile(null);
      setFilePreview(null);
      setErrors((current) => ({
        ...current,
        image: "اختر صورة بصيغة JPG أو PNG أو WebP.",
      }));
      return;
    }

    if (selected.size > MAX_IMAGE_BYTES) {
      setFile(null);
      setFilePreview(null);
      setErrors((current) => ({ ...current, image: "حجم الصورة يجب أن يكون أقل من 4 ميجابايت." }));
      return;
    }

    const objectUrl = URL.createObjectURL(selected);
    objectUrlRef.current = objectUrl;
    setFile(selected);
    setFilePreview(objectUrl);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const validationErrors: Record<string, string> = {};

    if (!name.trim()) {
      validationErrors.name = "اسم المنتج مطلوب.";
    }

    if (!brandId) {
      validationErrors.brand_id = "اختر العلامة التجارية.";
    }

    if (!description.trim()) {
      validationErrors.description = "وصف المنتج مطلوب.";
    }

    if (price.trim() === "" || Number.isNaN(Number(price)) || Number(price) < 0) {
      validationErrors.price = "أدخل سعراً صحيحاً.";
    }

    if (stock.trim() === "" || Number.isNaN(Number(stock)) || Number(stock) < 0) {
      validationErrors.stock = "أدخل كمية مخزون صحيحة.";
    }

    if (!isEditing && !file) {
      validationErrors.image = "صورة المنتج مطلوبة.";
    }

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const formData = new FormData();
    formData.append("brand_id", brandId);
    formData.append("name", name.trim());
    formData.append("description", description.trim());
    formData.append("price", price);
    formData.append("stock", stock);
    formData.append("is_active", isActive ? "1" : "0");

    const filledSpecs = Object.fromEntries(
      SPEC_FIELDS.map(({ key }) => [key, specs[key].trim()]).filter(([, value]) => value !== ""),
    );
    formData.append("specs", JSON.stringify(filledSpecs));

    if (file) {
      formData.append("image", file);
    }

    setIsSubmitting(true);

    try {
      if (product) {
        const saved = await adminApi.updateProduct(product.id, formData);
        onSaved(saved, "update");
      } else {
        const saved = await adminApi.createProduct(formData);
        onSaved(saved, "create");
      }
    } catch (requestError) {
      const serverErrors = getFieldErrors(requestError);
      const mapped = Object.fromEntries(
        Object.entries(serverErrors).map(([field, messages]) => [field, messages[0]]),
      );

      setErrors(mapped);

      if (Object.keys(mapped).length === 0) {
        setFormError(getErrorMessage(requestError));
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-ink/45 p-4 backdrop-blur-sm sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-dialog-title"
        className="mx-auto my-2 w-full max-w-2xl rounded-3xl border border-line bg-paper shadow-2xl"
      >
        <header className="flex items-start justify-between gap-4 border-b border-line/70 px-5 py-4 sm:px-7">
          <div>
            <h2 id="product-dialog-title" className="text-lg font-bold text-ink">
              {isEditing ? "تعديل المنتج" : "منتج جديد"}
            </h2>
            <p className="mt-1 text-[11px] text-muted">
              {isEditing
                ? "عدّل البيانات أو الصورة ثم احفظ التغييرات."
                : "أضف جهازاً جديداً إلى كتالوج المتجر."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="grid size-9 shrink-0 place-items-center rounded-full text-ink/40 transition hover:bg-ink/5 hover:text-ink disabled:opacity-50"
            aria-label="إغلاق"
          >
            <X className="size-4" aria-hidden />
          </button>
        </header>

        <form onSubmit={(event) => void handleSubmit(event)} className="space-y-5 px-5 py-5 sm:px-7">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="اسم المنتج"
              htmlFor="product-name"
              error={errors.name}
              required
              className="sm:col-span-2"
            >
              <Input
                id="product-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="iPhone 15 Pro Max 256GB"
                invalid={Boolean(errors.name)}
                disabled={isSubmitting}
              />
            </Field>

            <Field label="العلامة التجارية" htmlFor="product-brand" error={errors.brand_id} required>
              <Select
                id="product-brand"
                value={brandId}
                onChange={(event) => setBrandId(event.target.value)}
                invalid={Boolean(errors.brand_id)}
                disabled={isSubmitting}
              >
                <option value="" disabled>
                  {brands.length === 0 ? "لا توجد علامات متاحة" : "اختر العلامة"}
                </option>
                {brands.map((brand) => (
                  <option key={brand.id} value={brand.id}>
                    {brand.name}
                  </option>
                ))}
              </Select>
            </Field>

            <Field label="السعر (ج.م)" htmlFor="product-price" error={errors.price} required>
              <Input
                id="product-price"
                type="number"
                inputMode="decimal"
                min={0}
                step="0.01"
                dir="ltr"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                placeholder="38999"
                invalid={Boolean(errors.price)}
                disabled={isSubmitting}
              />
            </Field>

            <Field label="الكمية في المخزون" htmlFor="product-stock" error={errors.stock} required>
              <Input
                id="product-stock"
                type="number"
                inputMode="numeric"
                min={0}
                step="1"
                dir="ltr"
                value={stock}
                onChange={(event) => setStock(event.target.value)}
                placeholder="20"
                invalid={Boolean(errors.stock)}
                disabled={isSubmitting}
              />
            </Field>

            <Field
              label="الوصف"
              htmlFor="product-description"
              error={errors.description}
              required
              className="sm:col-span-2"
            >
              <Textarea
                id="product-description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="جهاز جديد مغلق بضمان محلي..."
                invalid={Boolean(errors.description)}
                disabled={isSubmitting}
              />
            </Field>
          </div>

          <div className="grid gap-4 sm:grid-cols-[180px_1fr] sm:items-start">
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-ink/80">
                الصورة
                {isEditing ? null : <span className="ms-1 text-accent">*</span>}
              </span>
              <label
                htmlFor="product-image"
                className={cn(
                  "grid aspect-square w-full cursor-pointer place-items-center overflow-hidden rounded-2xl border border-dashed border-line bg-white/70 text-center transition hover:border-ink/30",
                  errors.image && "border-rose-300",
                )}
                style={
                  preview
                    ? {
                        backgroundImage: `url(${preview})`,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                      }
                    : undefined
                }
              >
                {preview ? (
                  <span className="sr-only">تغيير صورة المنتج</span>
                ) : (
                  <span className="flex flex-col items-center gap-1.5 px-3 text-[10px] font-medium text-muted">
                    <ImagePlus className="size-5 text-ink/35" aria-hidden />
                    اختر صورة المنتج
                  </span>
                )}
              </label>
              <input
                id="product-image"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(event) => handleFileChange(event.target.files?.[0] ?? null)}
                disabled={isSubmitting}
              />
              <p className="text-[10px] leading-4 text-muted">
                JPG أو PNG أو WebP، أقل من 4 ميجابايت.
              </p>
              {errors.image ? (
                <p className="text-[11px] font-medium text-rose-600" role="alert">
                  {errors.image}
                </p>
              ) : null}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {SPEC_FIELDS.map((field) => (
                <Field
                  key={field.key}
                  label={field.label}
                  htmlFor={`product-spec-${field.key}`}
                  error={errors[`specs.${field.key}`]}
                >
                  <Input
                    id={`product-spec-${field.key}`}
                    value={specs[field.key]}
                    onChange={(event) =>
                      setSpecs((current) => ({ ...current, [field.key]: event.target.value }))
                    }
                    placeholder={field.placeholder}
                    dir="ltr"
                    invalid={Boolean(errors[`specs.${field.key}`])}
                    disabled={isSubmitting}
                  />
                </Field>
              ))}
            </div>
          </div>

          <label
            htmlFor="product-active"
            className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-line bg-white/70 px-4 py-3"
          >
            <span>
              <span className="block text-xs font-semibold text-ink">معروض في المتجر</span>
              <span className="mt-0.5 block text-[10px] text-muted">
                عند الإيقاف يبقى المنتج في لوحة الإدارة ولا يظهر للعملاء.
              </span>
            </span>
            <input
              id="product-active"
              type="checkbox"
              checked={isActive}
              onChange={(event) => setIsActive(event.target.checked)}
              disabled={isSubmitting}
              className="size-4 shrink-0 cursor-pointer accent-ink"
            />
          </label>

          {formError ? (
            <p
              className="rounded-xl bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700"
              role="alert"
            >
              {formError}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line/70 pt-4">
            <Button variant="ghost" size="sm" onClick={onClose} disabled={isSubmitting}>
              إلغاء
            </Button>
            <Button type="submit" size="sm" isLoading={isSubmitting}>
              {isEditing ? "حفظ التغييرات" : "إضافة المنتج"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
