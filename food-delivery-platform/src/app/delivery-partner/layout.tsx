"use client";

import { usePathname } from "next/navigation";
import { ProtectedDeliveryRoute } from "@/components/auth/ProtectedDeliveryRoute";
import { DeliveryShell } from "@/features/delivery/components/DeliveryShell";

export default function DeliveryPartnerLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLoginPage = pathname === "/delivery-partner/login";

  if (isLoginPage) return <>{children}</>;

  return (
    <ProtectedDeliveryRoute>
      <DeliveryShell>{children}</DeliveryShell>
    </ProtectedDeliveryRoute>
  );
}
