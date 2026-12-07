import type { CouponDocument } from "@/models/Coupon";

const FLAT_DELIVERY_FEE = 40;
const FREE_DELIVERY_THRESHOLD = 500;
const PLATFORM_FEE = 6;
const TAX_RATE = 0.05;

export interface PricedItem {
  price: number;
  quantity: number;
}

export function calculateOrderPricing(items: PricedItem[], coupon: CouponDocument | null) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  let discount = 0;
  if (coupon && subtotal >= coupon.minOrderValue) {
    discount = Math.min((subtotal * coupon.discountPercent) / 100, coupon.maxDiscount);
  }

  const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : FLAT_DELIVERY_FEE;
  const taxes = Math.round(subtotal * TAX_RATE);
  const platformFee = PLATFORM_FEE;
  const total = Math.max(Math.round(subtotal - discount + deliveryFee + platformFee + taxes), 0);

  return {
    subtotal,
    discount: Math.round(discount),
    deliveryFee,
    platformFee,
    taxes,
    total,
  };
}
