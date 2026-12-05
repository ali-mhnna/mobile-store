import type { Metadata } from "next";

import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "إنشاء حساب",
};

export default function RegisterPage() {
  return (
    <AuthShell
      title="إنشاء حساب جديد"
      description="حساب واحد لمتابعة الطلبات، حفظ السلة، وإتمام الشراء بسرعة."
    >
      <RegisterForm />
    </AuthShell>
  );
}
