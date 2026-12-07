"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppStore";
import { hydrateVendorSession } from "@/features/vendor/vendorAuthSlice";
import { hydrateVendorData } from "@/features/vendor/vendorSlice";
import { loadVendorSession } from "@/services/vendor-auth.service";
import { loadVendorData, saveVendorData } from "@/services/vendor-data.service";

export function VendorProvider({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();
  const vendorState = useAppSelector((s) => s.vendor);
  const isFirstPersist = useRef(true);

  // Hydrate once on mount from localStorage.
  useEffect(() => {
    dispatch(hydrateVendorSession(loadVendorSession()));
    dispatch(hydrateVendorData(loadVendorData()));
  }, [dispatch]);

  // Persist any dashboard edits back to localStorage, skipping the initial hydration write.
  useEffect(() => {
    if (isFirstPersist.current) {
      isFirstPersist.current = false;
      return;
    }
    if (vendorState.hasHydrated) {
      saveVendorData({
        menuItems: vendorState.menuItems,
        categories: vendorState.categories,
        coupons: vendorState.coupons,
        profile: vendorState.profile,
      });
    }
  }, [vendorState]);

  return <>{children}</>;
}
