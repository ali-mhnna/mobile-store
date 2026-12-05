import Link from "next/link";

import { buttonStyles } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center bg-paper px-6">
      <div className="text-center">
        <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-accent">
          خطأ 404
        </p>
        <h1 className="mt-3 text-3xl font-bold text-ink">هذه الصفحة غير موجودة</h1>
        <p className="mt-2 text-sm text-muted">
          ربما تم نقل الرابط أو حذف الصفحة التي تبحث عنها.
        </p>
        <Link href="/" className={buttonStyles({ size: "lg", className: "mt-6" })}>
          العودة للرئيسية
        </Link>
      </div>
    </div>
  );
}
