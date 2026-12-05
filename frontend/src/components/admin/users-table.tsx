"use client";

import { ShieldCheck, Trash2, X } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { cn } from "@/lib/cn";
import { USER_ROLE_META } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import type { User, UserRole } from "@/types/models";

const ROLES: UserRole[] = ["user", "admin"];

interface UsersTableProps {
  users: User[];
  actorId: number | undefined;
  pendingUserId: number | null;
  onRoleChange: (user: User, role: UserRole) => void;
  onDelete: (user: User) => void;
}

export function UsersTable({
  users,
  actorId,
  pendingUserId,
  onRoleChange,
  onDelete,
}: UsersTableProps) {
  const [confirmUserId, setConfirmUserId] = useState<number | null>(null);

  return (
    <div className="overflow-x-auto rounded-3xl border border-line/70 bg-white">
      <table className="w-full min-w-[52rem] text-start text-xs">
        <thead>
          <tr className="border-b border-line/70 text-[10px] uppercase tracking-wider text-muted">
            <th className="px-5 py-3.5 text-start font-semibold">المستخدم</th>
            <th className="px-5 py-3.5 text-start font-semibold">الهاتف</th>
            <th className="px-5 py-3.5 text-start font-semibold">الطلبات</th>
            <th className="px-5 py-3.5 text-start font-semibold">الصلاحية</th>
            <th className="px-5 py-3.5 text-start font-semibold">تاريخ التسجيل</th>
            <th className="px-5 py-3.5 text-start font-semibold">إجراءات</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line/60">
          {users.map((user) => {
            const isPending = pendingUserId === user.id;
            const isSelf = actorId === user.id;
            const isConfirming = confirmUserId === user.id;

            return (
              <tr key={user.id} className={cn("transition", isPending && "opacity-60")}>
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <span
                      className={cn(
                        "grid size-9 shrink-0 place-items-center rounded-full text-[11px] font-bold",
                        user.role === "admin"
                          ? "bg-ink text-paper"
                          : "bg-ink/[0.06] text-ink/60",
                      )}
                      aria-hidden
                    >
                      {user.name.trim().charAt(0) || "?"}
                    </span>
                    <div className="min-w-0">
                      <p className="flex items-center gap-1.5 font-semibold text-ink">
                        <span className="truncate">{user.name}</span>
                        {isSelf ? (
                          <span className="rounded-full bg-accent-soft px-1.5 py-0.5 text-[9px] font-bold text-accent-ink">
                            أنت
                          </span>
                        ) : null}
                      </p>
                      <p className="mt-0.5 truncate text-[10px] text-muted" dir="ltr">
                        {user.email}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="px-5 py-4 text-ink/60" dir="ltr">
                  {user.phone ?? "—"}
                </td>

                <td className="px-5 py-4">
                  <span className="rounded-full bg-ink/[0.05] px-2.5 py-1 text-[10px] font-bold text-ink/70">
                    {user.orders_count ?? 0}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <Select
                    value={user.role}
                    disabled={isSelf || isPending}
                    onChange={(event) => onRoleChange(user, event.target.value as UserRole)}
                    className="h-9 min-w-28 text-[11px]"
                    aria-label={`صلاحية ${user.name}`}
                    title={
                      isSelf
                        ? "لا يمكنك تغيير صلاحيتك بنفسك"
                        : USER_ROLE_META[user.role].description
                    }
                  >
                    {ROLES.map((role) => (
                      <option key={role} value={role}>
                        {USER_ROLE_META[role].label}
                      </option>
                    ))}
                  </Select>
                </td>

                <td className="px-5 py-4 text-ink/60">{formatDate(user.created_at)}</td>

                <td className="px-5 py-4">
                  {isSelf ? (
                    <span className="inline-flex items-center gap-1 text-[10px] text-muted">
                      <ShieldCheck className="size-3.5" aria-hidden />
                      حسابك
                    </span>
                  ) : isConfirming ? (
                    <div className="flex items-center gap-1.5">
                      <Button
                        variant="primary"
                        size="sm"
                        className="h-8 bg-rose-600 px-3 text-[10px] shadow-none hover:bg-rose-700"
                        disabled={isPending}
                        onClick={() => {
                          setConfirmUserId(null);
                          onDelete(user);
                        }}
                      >
                        تأكيد الحذف
                      </Button>
                      <button
                        type="button"
                        onClick={() => setConfirmUserId(null)}
                        className="grid size-8 place-items-center rounded-full text-ink/40 transition hover:bg-ink/5 hover:text-ink"
                        aria-label="إلغاء الحذف"
                      >
                        <X className="size-3.5" aria-hidden />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => setConfirmUserId(user.id)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[10px] font-semibold text-ink/50 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                      aria-label={`حذف حساب ${user.name}`}
                    >
                      <Trash2 className="size-3.5" aria-hidden />
                      حذف
                    </button>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
