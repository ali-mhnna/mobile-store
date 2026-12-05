"use client";

import { Wallet } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { getFieldErrors } from "@/lib/errors";
import { ordersApi } from "@/services/api/orders.api";
import type { CreateOrderPayload } from "@/types/api";
import type { Order, User } from "@/types/models";
import { ApiError } from "@/services/api/client";

interface CheckoutFormProps {
  user: User | null;
  onCreated: (order: Order) => void;
}

type FormValues = CreateOrderPayload;

function validate(values: FormValues): Record<string, string> {
  const errors: Record<string, string> = {};

  if (values.full_name.trim().length < 3) {
    errors.full_name = "اكتب الاسم الكامل (3 أحرف على الأقل).";
  }

  if (!/^[\d+\s-]{8,20}$/.test(values.phone.trim())) {
    errors.phone = "اكتب رقم هاتف صحيح (8 أرقام على الأقل).";
  }

  if (values.city.trim().length < 2) {
    errors.city = "اكتب اسم المحافظة أو المدينة.";
  }

  if (values.address.trim().length < 10) {
    errors.address = "اكتب العنوان بالتفصيل (الشارع، رقم المبنى، علامة مميزة).";
  }

  return errors;
}

export function CheckoutForm({ user, onCreated }: CheckoutFormProps) {
  const [values, setValues] = useState<FormValues>({
    full_name: user?.name ?? "",
    phone: user?.phone ?? "",
    city: "",
    address: "",
    notes: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField(field: keyof FormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field]) {
        return current;
      }

      const next = { ...current };
      delete next[field];

      return next;
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);

    const validationErrors = validate(values);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);

    try {
      const order = await ordersApi.create({
        ...values,
        full_name: values.full_name.trim(),
        phone: values.phone.trim(),
        city: values.city.trim(),
        address: values.address.trim(),
        notes: values.notes?.trim() || undefined,
      });

      onCreated(order);
    } catch (error) {
      const serverErrors = getFieldErrors(error);

      if (Object.keys(serverErrors).length > 0) {
        setErrors(
          Object.fromEntries(
            Object.entries(serverErrors).map(([field, messages]) => [field, messages[0]]),
          ),
        );
      } else {
        setSubmitError(
          error instanceof ApiError ? error.message : "تعذّر إنشاء الطلب، حاول مرة أخرى.",
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="rounded-3xl border border-line/70 bg-white p-5">
        <h2 className="text-sm font-bold text-ink">بيانات التوصيل</h2>
        <p className="mt-1 text-[11px] text-muted">
          سنستخدم هذه البيانات للتواصل معك وتأكيد موعد التوصيل.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="الاسم الكامل" htmlFor="full_name" error={errors.full_name} required>
            <Input
              id="full_name"
              value={values.full_name}
              onChange={(event) => updateField("full_name", event.target.value)}
              placeholder="مثال: أحمد محمود"
              invalid={Boolean(errors.full_name)}
              autoComplete="name"
            />
          </Field>

          <Field label="رقم الهاتف" htmlFor="phone" error={errors.phone} required>
            <Input
              id="phone"
              value={values.phone}
              onChange={(event) => updateField("phone", event.target.value)}
              placeholder="01XXXXXXXXX"
              inputMode="tel"
              invalid={Boolean(errors.phone)}
              autoComplete="tel"
            />
          </Field>

          <Field label="المحافظة / المدينة" htmlFor="city" error={errors.city} required>
            <Input
              id="city"
              value={values.city}
              onChange={(event) => updateField("city", event.target.value)}
              placeholder="القاهرة"
              invalid={Boolean(errors.city)}
              autoComplete="address-level2"
            />
          </Field>

          <Field
            label="العنوان بالتفصيل"
            htmlFor="address"
            error={errors.address}
            required
            className="sm:col-span-2"
          >
            <Input
              id="address"
              value={values.address}
              onChange={(event) => updateField("address", event.target.value)}
              placeholder="الشارع، رقم المبنى، الشقة، علامة مميزة"
              invalid={Boolean(errors.address)}
              autoComplete="street-address"
            />
          </Field>

          <Field
            label="ملاحظات (اختياري)"
            htmlFor="notes"
            hint="أي تفاصيل تساعد مندوب التوصيل."
            className="sm:col-span-2"
          >
            <Textarea
              id="notes"
              value={values.notes ?? ""}
              onChange={(event) => updateField("notes", event.target.value)}
              placeholder="مثال: الاتصال قبل الوصول بنصف ساعة"
            />
          </Field>
        </div>
      </div>

      <div className="flex items-start gap-3 rounded-3xl border border-line/70 bg-white p-5">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent-ink">
          <Wallet className="size-5" aria-hidden />
        </span>
        <div>
          <p className="text-sm font-bold text-ink">الدفع عند الاستلام</p>
          <p className="mt-1 text-[11px] leading-5 text-muted">
            لا يُخصم أي مبلغ الآن. تدفع نقداً للمندوب بعد استلام الجهاز وفحصه.
          </p>
        </div>
      </div>

      {submitError ? (
        <p className="rounded-xl bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700" role="alert">
          {submitError}
        </p>
      ) : null}

      <Button type="submit" size="lg" isLoading={isSubmitting} className="w-full">
        تأكيد الطلب
      </Button>
    </form>
  );
}
