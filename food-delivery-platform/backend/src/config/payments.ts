import Razorpay from "razorpay";
import Stripe from "stripe";
import { env } from "@/config/env";
import { logger } from "@/config/logger";

export const isRazorpayConfigured = Boolean(env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET);
export const isStripeConfigured = Boolean(env.STRIPE_SECRET_KEY);

export const razorpay = isRazorpayConfigured
  ? new Razorpay({ key_id: env.RAZORPAY_KEY_ID!, key_secret: env.RAZORPAY_KEY_SECRET! })
  : null;

export const stripe = isStripeConfigured
  ? new Stripe(env.STRIPE_SECRET_KEY!, { apiVersion: "2024-06-20" })
  : null;

if (!isRazorpayConfigured) logger.warn("Razorpay credentials not set — /payments/razorpay/* routes will 503");
if (!isStripeConfigured) logger.warn("Stripe credentials not set — /payments/stripe/* routes will 503");
