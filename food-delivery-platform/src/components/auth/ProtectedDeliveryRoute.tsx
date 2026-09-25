"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useAppSelector } from "@/hooks/useAppStore";
import { PageLoader } from "@/components/ui/Loading";

export function ProtectedDeliveryRoute({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { user, hasHydrated } = useAppSelector((s) => s.delivery);

  useEffect(() => {
    if (hasHydrated && !user) {
      router.replace("/delivery-partner/login");
    }
  }, [hasHydrated, user, router]);

  if (!hasHydrated || !user) {
    return <PageLoader label="Checking your session..." />;
  }

  return <>{children}</>;
}
