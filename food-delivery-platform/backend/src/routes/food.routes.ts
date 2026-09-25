import { Router } from "express";
import * as foodController from "@/controllers/food.controller";
import { requireAuth } from "@/middleware/auth";
import { requireRole } from "@/middleware/role";
import { validate } from "@/middleware/validate";
import { createFoodSchema, updateFoodSchema, idParamSchema } from "@/validators/restaurant.validator";

const router = Router();

// Public
router.get("/restaurant/:restaurantId", foodController.listFoodForRestaurant);
router.get("/search", foodController.searchFood);

// Restaurant owner
router.use(requireAuth, requireRole("restaurant"));
router.get("/mine", foodController.listMyMenu);
router.post("/", validate({ body: createFoodSchema }), foodController.createFood);
router.patch("/:id", validate({ params: idParamSchema, body: updateFoodSchema }), foodController.updateFood);
router.delete("/:id", validate({ params: idParamSchema }), foodController.deleteFood);
router.patch("/:id/availability", validate({ params: idParamSchema }), foodController.toggleAvailability);

export default router;
