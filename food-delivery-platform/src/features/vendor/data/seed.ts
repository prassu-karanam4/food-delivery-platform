import { getFoodByRestaurant, getRestaurantById } from "@/features/restaurants/data/mockData";
import type { VendorCoupon, VendorMenuItem, VendorProfile, VendorUser } from "@/features/vendor/types";
import type { FoodCategory } from "@/features/restaurants/types";

export const DEMO_VENDOR_RESTAURANT_ID = "r1";

/** Any email + a 6+ character password signs in as this demo vendor — see vendor-auth.service.ts. */
export function getDemoVendorUser(email: string): VendorUser {
  const restaurant = getRestaurantById(DEMO_VENDOR_RESTAURANT_ID)!;
  return {
    uid: `vendor-${email}`,
    email,
    restaurantId: restaurant.id,
    restaurantName: restaurant.name,
    ownerName: "Restaurant Owner",
  };
}

export function getSeedMenuItems(): VendorMenuItem[] {
  return getFoodByRestaurant(DEMO_VENDOR_RESTAURANT_ID).map((item) => ({
    ...item,
    isAvailable: true,
  }));
}

export function getSeedCategories(): FoodCategory[] {
  return ["Recommended", "Starters", "Main Course", "Breads", "Rice & Biryani", "Desserts", "Beverages"];
}

export function getSeedCoupons(): VendorCoupon[] {
  return [
    {
      id: "vc1",
      code: "SPICE50",
      discountPercent: 50,
      maxDiscount: 100,
      minOrderValue: 199,
      isActive: true,
    },
  ];
}

export function getSeedProfile(): VendorProfile {
  const restaurant = getRestaurantById(DEMO_VENDOR_RESTAURANT_ID)!;
  return {
    name: restaurant.name,
    cuisines: restaurant.cuisines,
    area: restaurant.area,
    image: restaurant.image,
    priceForTwo: restaurant.priceForTwo,
    deliveryTimeMinutes: restaurant.deliveryTimeMinutes,
    offerText: restaurant.offerText ?? "",
  };
}
