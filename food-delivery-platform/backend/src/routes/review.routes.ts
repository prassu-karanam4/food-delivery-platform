import { Router } from "express";
import * as reviewController from "@/controllers/review.controller";
import { requireAuth } from "@/middleware/auth";
import { requireRole } from "@/middleware/role";
import { validate } from "@/middleware/validate";
import { createReviewSchema } from "@/validators/common.validator";
import { idParamSchema } from "@/validators/restaurant.validator";

const router = Router();

router.get("/restaurant/:restaurantId", reviewController.listReviewsForRestaurant);

router.post("/", requireAuth, requireRole("customer"), validate({ body: createReviewSchema }), reviewController.createReview);

router.get("/", requireAuth, requireRole("admin"), reviewController.listAllReviews);
router.patch(
  "/:id/toggle-visibility",
  requireAuth,
  requireRole("admin"),
  validate({ params: idParamSchema }),
  reviewController.toggleReviewVisibility
);

export default router;
