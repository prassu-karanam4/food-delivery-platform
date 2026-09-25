import { z } from "zod";

const phoneNumber = z
  .string()
  .regex(/^\+91[6-9]\d{9}$/, "Phone number must be a valid +91 Indian mobile number");

export const sendOtpSchema = z.object({
  phoneNumber,
});

export const verifyOtpSchema = z.object({
  phoneNumber,
  otp: z.string().length(6, "OTP must be 6 digits"),
});

export const emailLoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1),
});

export const registerRestaurantOwnerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  restaurantName: z.string().min(2),
  area: z.string().min(2),
  cuisines: z.array(z.string()).min(1),
});
