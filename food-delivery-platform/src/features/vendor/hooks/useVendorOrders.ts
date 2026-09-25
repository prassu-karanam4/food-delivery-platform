"use client";

import { useAppSelector } from "@/hooks/useAppStore";

export function useVendorOrders() {
  const restaurantId = useAppSelector((s) => s.vendorAuth.user?.restaurantId);
  const allOrders = useAppSelector((s) => s.orders.items);
  return restaurantId ? allOrders.filter((o) => o.restaurantId === restaurantId) : [];
}
