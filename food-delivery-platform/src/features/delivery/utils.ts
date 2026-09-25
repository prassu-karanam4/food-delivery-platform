import { EARNING_PER_DELIVERY } from "@/features/delivery/types";
import type { Order } from "@/features/orders/types";

/** Flat-fee earnings model for the demo — a real system would factor in distance, surge, tips, etc. */
export function calculateEarningForOrder(_order: Order): number {
  return EARNING_PER_DELIVERY;
}

export function isToday(dateString: string): boolean {
  return new Date(dateString).toDateString() === new Date().toDateString();
}

export function buildMapsUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function isThisWeek(dateString: string): boolean {
  const date = new Date(dateString);
  const now = new Date();
  const diffDays = (now.getTime() - date.getTime()) / 86_400_000;
  return diffDays >= 0 && diffDays < 7;
}

