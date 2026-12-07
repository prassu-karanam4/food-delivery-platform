import { sleep } from "@/lib/utils";
import {
  RESTAURANTS,
  FOOD_ITEMS,
  OFFERS,
  CUISINE_CATEGORIES,
  getRestaurantById as findRestaurantById,
  getFoodByRestaurant as findFoodByRestaurant,
} from "@/features/restaurants/data/mockData";
import type { FoodItem, Offer, Restaurant, CuisineCategory } from "@/features/restaurants/types";

const SIMULATED_LATENCY_MS = 350;

export async function fetchRestaurants(): Promise<Restaurant[]> {
  await sleep(SIMULATED_LATENCY_MS);
  return RESTAURANTS;
}

export async function fetchRestaurantById(id: string): Promise<Restaurant | undefined> {
  await sleep(SIMULATED_LATENCY_MS);
  return findRestaurantById(id);
}

export async function fetchMenuByRestaurant(restaurantId: string): Promise<FoodItem[]> {
  await sleep(SIMULATED_LATENCY_MS);
  return findFoodByRestaurant(restaurantId);
}

export async function fetchOffers(): Promise<Offer[]> {
  await sleep(SIMULATED_LATENCY_MS);
  return OFFERS;
}

export async function fetchCuisineCategories(): Promise<CuisineCategory[]> {
  await sleep(150);
  return CUISINE_CATEGORIES;
}

export function searchRestaurantsAndFood(query: string): { restaurants: Restaurant[]; food: FoodItem[] } {
  const q = query.trim().toLowerCase();
  if (!q) return { restaurants: [], food: [] };

  const restaurants = RESTAURANTS.filter(
    (r) =>
      r.name.toLowerCase().includes(q) ||
      r.cuisines.some((c) => c.toLowerCase().includes(q)) ||
      r.area.toLowerCase().includes(q)
  );

  const food = FOOD_ITEMS.filter((f) => f.name.toLowerCase().includes(q) || f.category.toLowerCase().includes(q));

  return { restaurants, food };
}
