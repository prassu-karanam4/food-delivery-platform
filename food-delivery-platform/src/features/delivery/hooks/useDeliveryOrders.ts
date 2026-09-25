"use client";

import { useAppSelector } from "@/hooks/useAppStore";
import { getDerivedStatus } from "@/features/orders/utils";

/** Orders ready for pickup that haven't been claimed or rejected by this partner. */
export function useAvailableOrders() {
  const partnerId = useAppSelector((s) => s.delivery.user?.uid);
  const orders = useAppSelector((s) => s.orders.items);

  if (!partnerId) return [];

  return orders.filter((o) => {
    const status = getDerivedStatus(o);
    const isReadyForPickup = status === "confirmed" || status === "preparing";
    return isReadyForPickup && !o.deliveryPartnerId && !o.rejectedPartnerIds.includes(partnerId);
  });
}

/** The order this partner is currently carrying (accepted but not yet delivered/cancelled). */
export function useMyActiveOrder() {
  const partnerId = useAppSelector((s) => s.delivery.user?.uid);
  const orders = useAppSelector((s) => s.orders.items);

  if (!partnerId) return undefined;

  return orders.find((o) => {
    if (o.deliveryPartnerId !== partnerId) return false;
    const status = getDerivedStatus(o);
    return status !== "delivered" && status !== "cancelled";
  });
}

/** Past deliveries (completed or cancelled) handled by this partner. */
export function useMyDeliveryHistory() {
  const partnerId = useAppSelector((s) => s.delivery.user?.uid);
  const orders = useAppSelector((s) => s.orders.items);

  if (!partnerId) return [];

  return orders
    .filter((o) => o.deliveryPartnerId === partnerId)
    .filter((o) => {
      const status = getDerivedStatus(o);
      return status === "delivered" || status === "cancelled";
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}
