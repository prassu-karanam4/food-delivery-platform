import { Router } from "express";
import * as orderController from "@/controllers/order.controller";
import { requireAuth } from "@/middleware/auth";
import { requireRole } from "@/middleware/role";
import { validate } from "@/middleware/validate";
import { createOrderSchema, updateOrderStatusSchema, orderIdParamSchema } from "@/validators/order.validator";

const router = Router();

router.use(requireAuth);

router.post("/", requireRole("customer"), validate({ body: createOrderSchema }), orderController.createOrder);
router.get("/mine", requireRole("customer"), orderController.getMyOrders);

router.get("/restaurant/mine", requireRole("restaurant"), orderController.listOrdersForMyRestaurant);

router.get("/all", requireRole("admin"), orderController.listAllOrders);

router.get("/:id", validate({ params: orderIdParamSchema }), orderController.getOrderById);
router.patch(
  "/:id/status",
  requireRole("restaurant", "admin"),
  validate({ params: orderIdParamSchema, body: updateOrderStatusSchema }),
  orderController.updateOrderStatus
);

export default router;
