import type { CartItem } from "@/features/cart/types";
import type { Address } from "@/features/location/types";

export type OrderStatus = "placed" | "confirmed" | "preparing" | "out-for-delivery" | "delivered" | "cancelled";

export type PaymentMethod = "cod" | "upi" | "card" | "wallet";

export interface PriceBreakdown {
  subtotal: number;
  discount: number;
  deliveryFee: number;
  platformFee: number;
  taxes: number;
  total: number;
}

export interface Order {
  id: string;
  restaurantId: string;
  restaurantName: string;
  restaurantArea?: string;
  items: CartItem[];
  pricing: PriceBreakdown;
  address: Address;
  customerName: string;
  customerPhone: string;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  couponCode: string | null;
  createdAt: string;
  /** 4-digit code the customer shares with the delivery partner on handoff. */
  deliveryOtp: string;
  deliveryPartnerId: string | null;
  deliveryPartnerName: string | null;
  /** Partners who rejected this order — hides it from their available-orders pool. */
  rejectedPartnerIds: string[];
}
