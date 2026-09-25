import type { Order, OrderStatus } from "@/features/orders/types";

const STAGE_DURATIONS_MINUTES: { status: OrderStatus; afterMinutes: number }[] = [
  { status: "placed", afterMinutes: 0 },
  { status: "confirmed", afterMinutes: 2 },
  { status: "preparing", afterMinutes: 6 },
  { status: "out-for-delivery", afterMinutes: 18 },
  { status: "delivered", afterMinutes: 30 },
];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  placed: "Order placed",
  confirmed: "Order confirmed",
  preparing: "Preparing your food",
  "out-for-delivery": "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

/**
 * Derives the order's current status. Time-based simulation only covers
 * the restaurant-side stages (placed → confirmed → preparing); getting an
 * order picked up and delivered now requires explicit action from a
 * delivery partner (Phase 5) or the restaurant dashboard, so the tracker
 * doesn't silently "deliver" itself while a real OTP hand-off is pending.
 */
export function getDerivedStatus(order: Order): OrderStatus {
  if (order.status === "cancelled") return "cancelled";

  const progression: OrderStatus[] = ["placed", "confirmed", "preparing", "out-for-delivery", "delivered"];
  const restaurantControlledStages = STAGE_DURATIONS_MINUTES.filter(
    (s) => s.status === "placed" || s.status === "confirmed" || s.status === "preparing"
  );

  const elapsedMinutes = (Date.now() - new Date(order.createdAt).getTime()) / 60_000;
  let timeBasedIndex = 0;
  restaurantControlledStages.forEach((stage) => {
    if (elapsedMinutes >= stage.afterMinutes) timeBasedIndex = progression.indexOf(stage.status);
  });

  const storedIndex = Math.max(progression.indexOf(order.status), 0);
  const furthestIndex = Math.max(timeBasedIndex, storedIndex);

  return progression[furthestIndex] ?? "placed";
}

export function generateDeliveryOtp(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

export function getStatusProgress(status: OrderStatus): number {
  const order: OrderStatus[] = ["placed", "confirmed", "preparing", "out-for-delivery", "delivered"];
  const idx = order.indexOf(status);
  return idx === -1 ? 0 : (idx / (order.length - 1)) * 100;
}
