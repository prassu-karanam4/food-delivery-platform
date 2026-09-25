"use client";

import { usePathname } from "next/navigation";
import { ProtectedAdminRoute } from "@/components/auth/ProtectedAdminRoute";
import { AdminShell } from "@/features/admin/components/AdminShell";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLoginPage = pathname === "/admin/login";

  if (isLoginPage) return <>{children}</>;

  return (
    <ProtectedAdminRoute>
      <AdminShell>{children}</AdminShell>
    </ProtectedAdminRoute>
  );
}
