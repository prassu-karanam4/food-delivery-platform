import { Router } from "express";
import * as categoryController from "@/controllers/category.controller";
import { requireAuth } from "@/middleware/auth";
import { requireRole } from "@/middleware/role";
import { validate } from "@/middleware/validate";
import { createCategorySchema, idParamSchema } from "@/validators/restaurant.validator";

const router = Router();

router.get("/restaurant/:restaurantId", categoryController.listCategoriesForRestaurant);

router.use(requireAuth, requireRole("restaurant"));
router.post("/", validate({ body: createCategorySchema }), categoryController.createCategory);
router.delete("/:id", validate({ params: idParamSchema }), categoryController.deleteCategory);

export default router;
