"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useAppSelector } from "@/hooks/useAppStore";
import { PageLoader } from "@/components/ui/Loading";

/**
 * Wrap any page that requires a signed-in user. Redirects to /login,
 * preserving the original destination via ?redirect=.
 *
 * This is a client-side guard suited to the current Firebase + Redux
 * session model. Once the backend (Phase 7) issues an httpOnly session
 * cookie, promote this to Next.js middleware for a server-side check
 * that never flashes protected content before redirecting.
 */
export function ProtectedRoute({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { user, hasHydrated } = useAppSelector((s) => s.auth);

  useEffect(() => {
    if (hasHydrated && !user) {
      const redirect = typeof window !== "undefined" ? window.location.pathname : "/";
      router.replace(`/login?redirect=${encodeURIComponent(redirect)}`);
    }
  }, [hasHydrated, user, router]);

  if (!hasHydrated || !user) {
    return <PageLoader label="Checking your session..." />;
  }

  return <>{children}</>;
}
