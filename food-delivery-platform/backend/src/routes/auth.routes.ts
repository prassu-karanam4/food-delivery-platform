import { Router } from "express";
import * as authController from "@/controllers/auth.controller";
import { validate } from "@/middleware/validate";
import { otpLimiter, authLimiter } from "@/middleware/rateLimiter";
import {
  sendOtpSchema,
  verifyOtpSchema,
  emailLoginSchema,
  refreshTokenSchema,
  registerRestaurantOwnerSchema,
} from "@/validators/auth.validator";

const router = Router();

router.post("/otp/send", otpLimiter, validate({ body: sendOtpSchema }), authController.sendOtp);
router.post("/otp/verify", authLimiter, validate({ body: verifyOtpSchema }), authController.verifyOtp);

router.post("/restaurant/register", validate({ body: registerRestaurantOwnerSchema }), authController.registerRestaurantOwner);
router.post("/restaurant/login", authLimiter, validate({ body: emailLoginSchema }), authController.restaurantLogin);

router.post("/admin/login", authLimiter, validate({ body: emailLoginSchema }), authController.adminLogin);

router.post("/refresh", validate({ body: refreshTokenSchema }), authController.refreshToken);

export default router;
