import rateLimit from "express-rate-limit";
import { env } from "@/config/env";

/** General-purpose limiter applied to all /api routes. */
export const apiLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many requests, please try again later." },
});

/** Tighter limiter for OTP send/verify endpoints to slow down brute-force and SMS-bombing attempts. */
export const otpLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many OTP requests. Please wait before trying again." },
});

/** Stricter limiter for auth-verify endpoints, independent of the OTP-send limiter. */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many login attempts. Please wait before trying again." },
});
