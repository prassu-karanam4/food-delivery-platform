import type { FoodCategory, FoodItem } from "@/features/restaurants/types";

export interface VendorUser {
  uid: string;
  email: string;
  restaurantId: string;
  restaurantName: string;
  ownerName: string;
}

export type VendorAuthStatus = "idle" | "loading" | "authenticated" | "error";

export interface VendorMenuItem extends FoodItem {
  isAvailable: boolean;
}

export interface VendorCoupon {
  id: string;
  code: string;
  discountPercent: number;
  maxDiscount: number;
  minOrderValue: number;
  isActive: boolean;
}

export interface VendorProfile {
  name: string;
  cuisines: string[];
  area: string;
  image: string;
  priceForTwo: number;
  deliveryTimeMinutes: number;
  offerText: string;
}

export interface VendorState {
  menuItems: VendorMenuItem[];
  categories: FoodCategory[];
  coupons: VendorCoupon[];
  profile: VendorProfile;
}
