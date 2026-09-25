import { Router } from "express";
import * as restaurantController from "@/controllers/restaurant.controller";
import { requireAuth, optionalAuth } from "@/middleware/auth";
import { requireRole } from "@/middleware/role";
import { validate } from "@/middleware/validate";
import { updateRestaurantSchema, idParamSchema } from "@/validators/restaurant.validator";
import { z } from "zod";

const router = Router();

// Public
router.get("/", optionalAuth, restaurantController.listRestaurants);
router.get("/:id", validate({ params: idParamSchema }), restaurantController.getRestaurantById);

// Restaurant owner
router.get("/me/mine", requireAuth, requireRole("restaurant"), restaurantController.getMyRestaurant);
router.patch(
  "/me/mine",
  requireAuth,
  requireRole("restaurant"),
  validate({ body: updateRestaurantSchema }),
  restaurantController.updateMyRestaurant
);

// Admin
router.patch(
  "/:id/status",
  requireAuth,
  requireRole("admin"),
  validate({ params: idParamSchema, body: z.object({ isActive: z.boolean() }) }),
  restaurantController.setRestaurantActiveStatus
);
router.patch(
  "/:id/commission",
  requireAuth,
  requireRole("admin"),
  validate({ params: idParamSchema, body: z.object({ commissionRate: z.number().min(0).max(100) }) }),
  restaurantController.setCommissionRate
);

export default router;
