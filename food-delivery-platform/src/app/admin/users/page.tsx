"use client";

import { Card } from "@/components/ui/Card";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppStore";
import { toggleUserStatus } from "@/features/admin/adminSlice";
import { cn } from "@/lib/utils";

export default function AdminUsersPage() {
  const dispatch = useAppDispatch();
  const users = useAppSelector((s) => s.admin.users);

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-dark">Users</h1>
      <p className="mt-1 text-sm text-muted">{users.length} registered customers on the platform.</p>

      <div className="mt-6 space-y-2.5">
        {users.map((user) => (
          <Card key={user.id} className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-dark">{user.name}</p>
              <p className="text-xs text-muted">
                {user.email} · {user.phone}
              </p>
              <p className="mt-0.5 text-xs text-muted">
                {user.totalOrders} orders · joined{" "}
                {new Date(user.joinedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
              </p>
            </div>
            <button
              onClick={() => dispatch(toggleUserStatus(user.id))}
              className={cn(
                "shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold",
                user.status === "active" ? "bg-success/10 text-success" : "bg-error/10 text-error"
              )}
            >
              {user.status === "active" ? "Active" : "Blocked"}
            </button>
          </Card>
        ))}
      </div>
    </div>
  );
}
