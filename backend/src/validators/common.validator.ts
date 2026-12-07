import { z } from "zod";

export const createAddressSchema = z.object({
  label: z.enum(["Home", "Work", "Other"]).default("Home"),
  line1: z.string().min(3),
  line2: z.string().optional(),
  city: z.string().min(1),
  state: z.string().min(1),
  pincode: z.string().length(6),
  latitude: z.number(),
  longitude: z.number(),
  isDefault: z.boolean().default(false),
});

export const updateAddressSchema = createAddressSchema.partial();

export const createCouponSchema = z.object({
  code: z.string().min(3).max(20),
  description: z.string().optional(),
  restaurantId: z.string().optional(),
  discountPercent: z.number().min(0).max(100),
  maxDiscount: z.number().positive(),
  minOrderValue: z.number().min(0).default(0),
  newUsersOnly: z.boolean().default(false),
  validTill: z.coerce.date().optional(),
});

export const validateCouponSchema = z.object({
  code: z.string().min(1),
  subtotal: z.number().min(0),
  restaurantId: z.string().optional(),
});

export const createOfferSchema = z.object({
  title: z.string().min(2),
  bannerText: z.string().min(2),
  endsAt: z.coerce.date().optional(),
});

export const createReviewSchema = z.object({
  orderId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(500).optional(),
});
