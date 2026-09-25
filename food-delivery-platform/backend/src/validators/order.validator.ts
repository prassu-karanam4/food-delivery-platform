import { z } from "zod";
import { ORDER_STATUSES } from "@/models/Order";

export const createOrderSchema = z.object({
  restaurantId: z.string().min(1),
  items: z
    .array(
      z.object({
        foodId: z.string().min(1),
        quantity: z.number().int().min(1).max(20),
      })
    )
    .min(1, "Cart cannot be empty"),
  addressId: z.string().min(1),
  paymentMethod: z.enum(["cod", "upi", "card", "wallet"]),
  couponCode: z.string().trim().optional(),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES),
});

export const confirmDeliverySchema = z.object({
  otp: z.string().length(4, "Delivery OTP must be 4 digits"),
});

export const orderIdParamSchema = z.object({
  id: z.string().min(1),
});
