"use client";

import { useEffect } from "react";
import type { ReactNode } from "react";
import { useAppDispatch } from "@/hooks/useAppStore";
import { hydrateOrders } from "@/features/orders/ordersSlice";
import { loadOrders } from "@/services/order.service";
import { subscribe } from "@/lib/realtimeBus";

export function OrdersProvider({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(hydrateOrders(loadOrders()));

    // Another tab (e.g. the restaurant dashboard or delivery app) changed an
    // order — re-read from localStorage so this tab's view stays live too.
    const unsubscribe = subscribe((event) => {
      if (event.type === "order:status-updated" || event.type === "order:new") {
        dispatch(hydrateOrders(loadOrders()));
      }
    });

    return unsubscribe;
  }, [dispatch]);

  return <>{children}</>;
}
