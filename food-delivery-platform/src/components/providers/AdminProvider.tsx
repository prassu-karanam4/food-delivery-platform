"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppStore";
import { hydrateAdminSession } from "@/features/admin/adminAuthSlice";
import { hydrateAdminData } from "@/features/admin/adminSlice";
import { loadAdminSession } from "@/services/admin-auth.service";
import { loadAdminData, saveAdminData } from "@/services/admin-data.service";
import type { AdminState } from "@/features/admin/types";

export function AdminProvider({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();
  const adminState = useAppSelector((s) => s.admin);
  const isFirstPersist = useRef(true);

  useEffect(() => {
    dispatch(hydrateAdminSession(loadAdminSession()));
    dispatch(hydrateAdminData(loadAdminData()));
  }, [dispatch]);

  useEffect(() => {
    if (isFirstPersist.current) {
      isFirstPersist.current = false;
      return;
    }
    if (adminState.hasHydrated) {
      const persistable: AdminState = {
        restaurantStatus: adminState.restaurantStatus,
        commissionRates: adminState.commissionRates,
        users: adminState.users,
        deliveryPartners: adminState.deliveryPartners,
        coupons: adminState.coupons,
        reviews: adminState.reviews,
        tickets: adminState.tickets,
      };
      saveAdminData(persistable);
    }
  }, [adminState]);

  return <>{children}</>;
}
