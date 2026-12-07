import { Router } from "express";
import * as notificationController from "@/controllers/notification.controller";
import { requireAuth } from "@/middleware/auth";
import { validate } from "@/middleware/validate";
import { idParamSchema } from "@/validators/restaurant.validator";

const router = Router();

router.use(requireAuth);

router.get("/", notificationController.listMyNotifications);
router.patch("/:id/read", validate({ params: idParamSchema }), notificationController.markAsRead);
router.patch("/read-all", notificationController.markAllAsRead);

export default router;
