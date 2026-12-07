import { Router } from "express";
import * as adminController from "@/controllers/admin.controller";
import { requireAuth } from "@/middleware/auth";
import { requireRole } from "@/middleware/role";
import { validate } from "@/middleware/validate";
import { idParamSchema } from "@/validators/restaurant.validator";

const router = Router();

router.use(requireAuth, requireRole("admin"));

router.get("/dashboard", adminController.getDashboardStats);
router.get("/users", adminController.listUsers);
router.patch("/users/:id/toggle-block", validate({ params: idParamSchema }), adminController.toggleUserBlock);

router.get("/delivery-partners", adminController.listDeliveryPartners);
router.patch(
  "/delivery-partners/:id/toggle-block",
  validate({ params: idParamSchema }),
  adminController.toggleDeliveryPartnerBlock
);

router.get("/reports/revenue", adminController.getRevenueReport);
router.get("/reports/order-status", adminController.getOrderStatusBreakdown);

export default router;
