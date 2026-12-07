import { z } from "zod";

export const createRestaurantSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
  image: z.string().url(),
  cuisines: z.array(z.string()).min(1),
  area: z.string().min(2),
  priceForTwo: z.number().min(0).default(0),
  deliveryTimeMinutes: z.number().min(1).default(30),
  isPureVeg: z.boolean().default(false),
  latitude: z.number(),
  longitude: z.number(),
});

export const updateRestaurantSchema = createRestaurantSchema.partial();

export const createFoodSchema = z.object({
  categoryId: z.string().min(1),
  name: z.string().min(2),
  description: z.string().default(""),
  price: z.number().positive(),
  discountPrice: z.number().positive().optional(),
  image: z.string().url(),
  isVeg: z.boolean().default(true),
  isBestseller: z.boolean().default(false),
});

export const updateFoodSchema = createFoodSchema.partial();

export const createCategorySchema = z.object({
  name: z.string().min(1),
  sortOrder: z.number().int().default(0),
});

export const idParamSchema = z.object({
  id: z.string().min(1),
});
