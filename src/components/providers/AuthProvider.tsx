"use client";

import { useEffect } from "react";
import type { ReactNode } from "react";
import { useAppDispatch } from "@/hooks/useAppStore";
import { setUser } from "@/features/auth/authSlice";
import { subscribeToAuthChanges } from "@/services/auth.service";

/**
 * Subscribes once on mount to the persisted session (Firebase's
 * onAuthStateChanged in production, localStorage in demo mode) and syncs
 * it into Redux — this is what keeps the user logged in across reloads.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges((user) => {
      dispatch(setUser(user));
    });
    return unsubscribe;
  }, [dispatch]);

  return <>{children}</>;
}
