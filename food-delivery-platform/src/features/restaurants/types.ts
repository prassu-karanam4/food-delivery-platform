export interface Restaurant {
  id: string;
  name: string;
  slug: string;
  image: string;
  cuisines: string[];
  rating: number;
  ratingCount: number;
  deliveryTimeMinutes: number;
  priceForTwo: number;
  distanceKm: number;
  isPromoted?: boolean;
  offerText?: string;
  isPureVeg?: boolean;
  area: string;
}

/**
 * Category names are open-ended since restaurant partners can define their
 * own (see the vendor Categories page) — not a fixed enum.
 */
export type FoodCategory = string;

export interface FoodItem {
  id: string;
  restaurantId: string;
  name: string;
  description: string;
  price: number;
  discountPrice?: number;
  image: string;
  rating: number;
  ratingCount: number;
  isVeg: boolean;
  isBestseller?: boolean;
  category: FoodCategory;
}

export interface Offer {
  id: string;
  code: string;
  title: string;
  description: string;
  minOrderValue: number;
  discountPercent: number;
  maxDiscount: number;
  validTill: string;
}

export interface CuisineCategory {
  id: string;
  name: string;
  emoji: string;
}
