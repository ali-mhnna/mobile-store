import type { Metadata } from "next";
import { Suspense } from "react";

import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "تسجيل الدخول",
};

export default function LoginPage() {
  return (
    <AuthShell
      title="تسجيل الدخول"
      description="ادخل إلى حسابك لمتابعة طلباتك وإتمام عمليات الشراء."
    >
      <Suspense fallback={<Skeleton className="h-80 w-full rounded-2xl" />}>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
