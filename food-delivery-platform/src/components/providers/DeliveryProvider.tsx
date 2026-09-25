"use client";

import { useEffect } from "react";
import type { ReactNode } from "react";
import { useAppDispatch } from "@/hooks/useAppStore";
import { hydrateDeliverySession } from "@/features/delivery/deliverySlice";
import { loadDeliverySession } from "@/services/delivery-auth.service";

export function DeliveryProvider({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(hydrateDeliverySession(loadDeliverySession()));
  }, [dispatch]);

  return <>{children}</>;
}
