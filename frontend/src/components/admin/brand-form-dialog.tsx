"use client";

import { ImagePlus, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/cn";
import { getErrorMessage, getFieldErrors } from "@/lib/errors";
import { adminApi } from "@/services/api/admin.api";
import type { Brand } from "@/types/models";

const MAX_LOGO_BYTES = 2 * 1024 * 1024;
const ALLOWED_LOGO_TYPES = ["image/jpeg", "image/png", "image/webp"];
const SLUG_PATTERN = /^[a-zA-Z0-9_-]+$/;

interface BrandFormDialogProps {
  open: boolean;
  /** null creates a brand; a brand edits it. */
  brand: Brand | null;
  onClose: () => void;
  onSaved: (brand: Brand, mode: "create" | "update") => void;
}

/**
 * Keyed by brand id so opening the form for another brand mounts a fresh form
 * with the right initial values instead of syncing state in effects.
 */
export function BrandFormDialog({ open, brand, onClose, onSaved }: BrandFormDialogProps) {
  if (!open) {
    return null;
  }

  return (
    <BrandForm
      key={brand?.id ?? "new"}
      brand={brand}
      onClose={onClose}
      onSaved={onSaved}
    />
  );
}

function BrandForm({ brand, onClose, onSaved }: Omit<BrandFormDialogProps, "open">) {
  const isEditing = brand !== null;

  const [name, setName] = useState(brand?.name ?? "");
  const [slug, setSlug] = useState(brand?.slug ?? "");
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

  const preview = filePreview ?? brand?.logo ?? null;

  function handleFileChange(selected: File | null) {
    setErrors((current) => ({ ...current, logo: "" }));

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }

    if (!selected) {
      setFile(null);
      setFilePreview(null);
      return;
    }

    if (!ALLOWED_LOGO_TYPES.includes(selected.type)) {
      setFile(null);
      setFilePreview(null);
      setErrors((current) => ({ ...current, logo: "اختر صورة بصيغة JPG أو PNG أو WebP." }));
      return;
    }

    if (selected.size > MAX_LOGO_BYTES) {
      setFile(null);
      setFilePreview(null);
      setErrors((current) => ({ ...current, logo: "حجم الشعار يجب أن يكون أقل من 2 ميجابايت." }));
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
    const trimmedSlug = slug.trim();

    if (!name.trim()) {
      validationErrors.name = "اسم العلامة التجارية مطلوب.";
    }

    if (trimmedSlug && !SLUG_PATTERN.test(trimmedSlug)) {
      validationErrors.slug = "المعرّف يقبل الحروف الإنجليزية والأرقام والشرطة فقط.";
    }

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const formData = new FormData();
    formData.append("name", name.trim());

    // An empty slug keeps the current one (or is derived from the name) on the server.
    if (trimmedSlug) {
      formData.append("slug", trimmedSlug);
    }

    if (file) {
      formData.append("logo", file);
    }

    setIsSubmitting(true);

    try {
      if (brand) {
        const saved = await adminApi.updateBrand(brand.id, formData);
        onSaved(saved, "update");
      } else {
        const saved = await adminApi.createBrand(formData);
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
        aria-labelledby="brand-dialog-title"
        className="mx-auto my-2 w-full max-w-lg rounded-3xl border border-line bg-paper shadow-2xl"
      >
        <header className="flex items-start justify-between gap-4 border-b border-line/70 px-5 py-4 sm:px-7">
          <div>
            <h2 id="brand-dialog-title" className="text-lg font-bold text-ink">
              {isEditing ? "تعديل العلامة التجارية" : "علامة تجارية جديدة"}
            </h2>
            <p className="mt-1 text-[11px] text-muted">
              {isEditing
                ? "عدّل الاسم أو الشعار ثم احفظ التغييرات."
                : "أضف علامة لتتمكن من ربط منتجات جديدة بها."}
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
          <Field label="اسم العلامة" htmlFor="brand-name" error={errors.name} required>
            <Input
              id="brand-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Xiaomi"
              invalid={Boolean(errors.name)}
              disabled={isSubmitting}
            />
          </Field>

          <Field
            label="المعرّف (slug)"
            htmlFor="brand-slug"
            error={errors.slug}
            hint="اختياري؛ يُشتق من الاسم تلقائياً إن تُرك فارغاً."
          >
            <Input
              id="brand-slug"
              value={slug}
              onChange={(event) => setSlug(event.target.value)}
              placeholder="xiaomi"
              dir="ltr"
              invalid={Boolean(errors.slug)}
              disabled={isSubmitting}
            />
          </Field>

          <div className="flex items-center gap-4">
            <label
              htmlFor="brand-logo"
              className={cn(
                "grid size-24 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-2xl border border-dashed border-line bg-white/80 text-center transition hover:border-ink/30",
                errors.logo && "border-rose-300",
              )}
              style={
                preview
                  ? {
                      backgroundImage: `url(${preview})`,
                      backgroundSize: "contain",
                      backgroundPosition: "center",
                      backgroundRepeat: "no-repeat",
                    }
                  : undefined
              }
            >
              {preview ? (
                <span className="sr-only">تغيير شعار العلامة</span>
              ) : (
                <span className="flex flex-col items-center gap-1.5 px-2 text-[10px] font-medium text-muted">
                  <ImagePlus className="size-5 text-ink/35" aria-hidden />
                  الشعار
                </span>
              )}
            </label>
            <div className="min-w-0 space-y-1">
              <p className="text-xs font-semibold text-ink">
                شعار العلامة
                <span className="ms-1 text-[10px] font-normal text-muted">(اختياري)</span>
              </p>
              <input
                id="brand-logo"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="w-full text-[11px] text-muted file:me-3 file:rounded-full file:border-0 file:bg-ink/5 file:px-3 file:py-1.5 file:text-[10px] file:font-semibold file:text-ink/70 hover:file:bg-ink/10"
                onChange={(event) => handleFileChange(event.target.files?.[0] ?? null)}
                disabled={isSubmitting}
              />
              <p className="text-[10px] leading-4 text-muted">
                JPG أو PNG أو WebP، أقل من 2 ميجابايت.
              </p>
              {errors.logo ? (
                <p className="text-[11px] font-medium text-rose-600" role="alert">
                  {errors.logo}
                </p>
              ) : null}
            </div>
          </div>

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
              {isEditing ? "حفظ التغييرات" : "إضافة العلامة"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
