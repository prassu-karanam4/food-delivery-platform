"use client";

import { usePathname } from "next/navigation";
import { ProtectedVendorRoute } from "@/components/auth/ProtectedVendorRoute";
import { DashboardShell } from "@/features/vendor/components/DashboardShell";

export default function RestaurantLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLoginPage = pathname === "/restaurant/login";

  if (isLoginPage) return <>{children}</>;

  return (
    <ProtectedVendorRoute>
      <DashboardShell>{children}</DashboardShell>
    </ProtectedVendorRoute>
  );
}
