import { Router } from "express";
import * as couponController from "@/controllers/coupon.controller";
import { requireAuth } from "@/middleware/auth";
import { requireRole } from "@/middleware/role";
import { validate } from "@/middleware/validate";
import { createCouponSchema, validateCouponSchema } from "@/validators/common.validator";
import { idParamSchema } from "@/validators/restaurant.validator";

const router = Router();

router.use(requireAuth);

router.post("/validate", requireRole("customer"), validate({ body: validateCouponSchema }), couponController.validateCoupon);

router.get("/", requireRole("restaurant", "admin"), couponController.listCoupons);
router.post("/", requireRole("restaurant", "admin"), validate({ body: createCouponSchema }), couponController.createCoupon);
router.patch("/:id/toggle", requireRole("restaurant", "admin"), validate({ params: idParamSchema }), couponController.toggleCoupon);
router.delete("/:id", requireRole("restaurant", "admin"), validate({ params: idParamSchema }), couponController.deleteCoupon);

export default router;
