import { Router } from "express";
import * as deliveryController from "@/controllers/deliveryPartner.controller";
import { requireAuth } from "@/middleware/auth";
import { requireRole } from "@/middleware/role";
import { validate } from "@/middleware/validate";
import { otpLimiter, authLimiter } from "@/middleware/rateLimiter";
import { sendOtpSchema, verifyOtpSchema } from "@/validators/auth.validator";
import { confirmDeliverySchema, orderIdParamSchema } from "@/validators/order.validator";

const router = Router();

router.post("/otp/send", otpLimiter, validate({ body: sendOtpSchema }), deliveryController.sendDeliveryOtp);
router.post("/otp/verify", authLimiter, validate({ body: verifyOtpSchema }), deliveryController.verifyDeliveryOtp);

router.use(requireAuth, requireRole("delivery"));

router.get("/me", deliveryController.getMyProfile);
router.patch("/me", deliveryController.updateMyProfile);
router.post("/me/toggle-online", deliveryController.toggleOnlineStatus);

router.get("/orders/available", deliveryController.getAvailableOrders);
router.get("/orders/history", deliveryController.getMyDeliveryHistory);
router.post("/orders/:id/accept", validate({ params: orderIdParamSchema }), deliveryController.acceptOrder);
router.post("/orders/:id/reject", validate({ params: orderIdParamSchema }), deliveryController.rejectOrder);
router.post("/orders/:id/pickup", validate({ params: orderIdParamSchema }), deliveryController.markPickedUp);
router.post(
  "/orders/:id/confirm-delivery",
  validate({ params: orderIdParamSchema, body: confirmDeliverySchema }),
  deliveryController.confirmDelivery
);

export default router;
