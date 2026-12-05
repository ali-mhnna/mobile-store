"use client";

import { Search, UsersRound } from "lucide-react";
import { useEffect, useState } from "react";

import { UsersTable } from "@/components/admin/users-table";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Input } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import { RowsSkeleton } from "@/components/ui/skeleton";
import { useAdminUsers } from "@/hooks/use-admin";
import { cn } from "@/lib/cn";
import { USER_ROLE_META } from "@/lib/constants";
import { getErrorMessage } from "@/lib/errors";
import { adminApi } from "@/services/api/admin.api";
import { useAuthStore } from "@/stores/auth.store";
import type { User, UserRole } from "@/types/models";

const FILTERS: { value: UserRole | "all"; label: string }[] = [
  { value: "all", label: "الكل" },
  { value: "admin", label: USER_ROLE_META.admin.label },
  { value: "user", label: USER_ROLE_META.user.label },
];

export default function AdminUsersPage() {
  const actor = useAuthStore((state) => state.user);
  const [term, setTerm] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<UserRole | "all">("all");
  const [page, setPage] = useState(1);
  const [pendingUserId, setPendingUserId] = useState<number | null>(null);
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

  const { data, isLoading, error, refetch } = useAdminUsers({
    search,
    role: roleFilter === "all" ? undefined : roleFilter,
    page,
  });

  async function handleRoleChange(user: User, role: UserRole) {
    setPendingUserId(user.id);
    setNotice(null);

    try {
      await adminApi.updateUserRole(user.id, role);
      setNotice({
        tone: "success",
        message: `تم تحديث صلاحية «${user.name}» إلى ${USER_ROLE_META[role].label}.`,
      });
      refetch();
    } catch (requestError) {
      setNotice({ tone: "error", message: getErrorMessage(requestError) });
    } finally {
      setPendingUserId(null);
    }
  }

  async function handleDelete(user: User) {
    setPendingUserId(user.id);
    setNotice(null);

    try {
      await adminApi.deleteUser(user.id);
      setNotice({ tone: "success", message: `تم حذف حساب «${user.name}».` });
      refetch();
    } catch (requestError) {
      setNotice({ tone: "error", message: getErrorMessage(requestError) });
    } finally {
      setPendingUserId(null);
    }
  }

  const users = data?.data ?? [];

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-ink">المستخدمون</h1>
        <p className="mt-1 text-xs text-muted">
          استعرض حسابات العملاء{data ? ` (${data.meta.total})` : ""}، امنح صلاحية الإدارة أو
          اسحبها، واحذف الحسابات غير المرتبطة بطلبات.
        </p>
      </header>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="hide-scrollbar flex gap-1.5 overflow-x-auto">
          {FILTERS.map((filter) => (
            <button
              key={filter.value}
              type="button"
              onClick={() => {
                setRoleFilter(filter.value);
                setPage(1);
              }}
              className={cn(
                "shrink-0 rounded-full px-3.5 py-2 text-[11px] font-semibold transition",
                roleFilter === filter.value
                  ? "bg-ink text-paper"
                  : "border border-line bg-white/60 text-ink/55 hover:text-ink",
              )}
            >
              {filter.label}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:max-w-sm">
          <Search
            className="pointer-events-none absolute start-4 top-1/2 size-4 -translate-y-1/2 text-muted"
            aria-hidden
          />
          <Input
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="ابحث بالاسم أو البريد أو الهاتف..."
            className="ps-11"
            aria-label="بحث في المستخدمين"
          />
        </div>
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

      {!isLoading && !error && users.length === 0 ? (
        <EmptyState
          icon={UsersRound}
          title="لا يوجد مستخدمون مطابقون"
          description="جرّب كلمة بحث أخرى أو أزل فلتر الصلاحية."
        />
      ) : null}

      {users.length > 0 ? (
        <UsersTable
          users={users}
          actorId={actor?.id}
          pendingUserId={pendingUserId}
          onRoleChange={(user, role) => void handleRoleChange(user, role)}
          onDelete={(user) => void handleDelete(user)}
        />
      ) : null}

      {data && data.meta.last_page > 1 ? (
        <Pagination meta={data.meta} onPageChange={setPage} />
      ) : null}

      <p className="text-[10px] leading-5 text-muted">
        ملاحظة: لا يمكنك تغيير صلاحيتك أو حذف حسابك من هنا، ولا يمكن حذف عميل لديه طلبات
        مسجّلة حتى لا تُفقد سجلات البيع.
      </p>
    </div>
  );
}
