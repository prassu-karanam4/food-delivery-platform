import { Router } from "express";
import * as userController from "@/controllers/user.controller";
import { requireAuth } from "@/middleware/auth";
import { requireRole } from "@/middleware/role";

const router = Router();

router.use(requireAuth, requireRole("customer"));

router.get("/me", userController.getMyProfile);
router.patch("/me", userController.updateMyProfile);
router.get("/me/wishlist", userController.getMyWishlist);
router.post("/me/wishlist/:foodId", userController.toggleWishlistItem);

export default router;
