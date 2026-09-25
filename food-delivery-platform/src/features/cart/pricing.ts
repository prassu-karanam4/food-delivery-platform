import { OFFERS } from "@/features/restaurants/data/mockData";
import type { CartItem } from "@/features/cart/types";
import type { PriceBreakdown } from "@/features/orders/types";

const FLAT_DELIVERY_FEE = 40;
const FREE_DELIVERY_THRESHOLD = 500;
const PLATFORM_FEE = 6;
const TAX_RATE = 0.05;

export function calculatePricing(items: CartItem[], couponCode: string | null): PriceBreakdown {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  let discount = 0;
  if (couponCode) {
    const offer = OFFERS.find((o) => o.code === couponCode);
    if (offer && subtotal >= offer.minOrderValue) {
      discount = Math.min((subtotal * offer.discountPercent) / 100, offer.maxDiscount);
    }
  }

  const deliveryFee = subtotal >= FREE_DELIVERY_THRESHOLD || subtotal === 0 ? 0 : FLAT_DELIVERY_FEE;
  const taxes = Math.round(subtotal * TAX_RATE);
  const platformFee = subtotal > 0 ? PLATFORM_FEE : 0;
  const total = Math.max(subtotal - discount + deliveryFee + platformFee + taxes, 0);

  return {
    subtotal,
    discount: Math.round(discount),
    deliveryFee,
    platformFee,
    taxes,
    total: Math.round(total),
  };
}

export function findApplicableCoupon(code: string, subtotal: number) {
  const offer = OFFERS.find((o) => o.code.toLowerCase() === code.trim().toLowerCase());
  if (!offer) return { offer: null, error: "Invalid coupon code." };
  if (subtotal < offer.minOrderValue) {
    return { offer: null, error: `Add items worth ₹${offer.minOrderValue - subtotal} more to use this code.` };
  }
  return { offer, error: null };
}
