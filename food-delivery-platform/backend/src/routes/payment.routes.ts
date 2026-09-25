import { Router } from "express";
import * as paymentController from "@/controllers/payment.controller";
import { requireAuth } from "@/middleware/auth";
import { requireRole } from "@/middleware/role";
import { validate } from "@/middleware/validate";
import { orderIdBodySchema, verifyRazorpaySchema, refundSchema } from "@/validators/payment.validator";

const router = Router();

router.use(requireAuth);

router.post("/", requireRole("customer"), validate({ body: orderIdBodySchema }), paymentController.createPayment);
router.get("/order/:orderId", paymentController.getPaymentForOrder);

router.post(
  "/razorpay/order",
  requireRole("customer"),
  validate({ body: orderIdBodySchema }),
  paymentController.createRazorpayOrder
);
router.post(
  "/razorpay/verify",
  requireRole("customer"),
  validate({ body: verifyRazorpaySchema }),
  paymentController.verifyRazorpayPayment
);

router.post(
  "/stripe/intent",
  requireRole("customer"),
  validate({ body: orderIdBodySchema }),
  paymentController.createStripeIntent
);

router.post(
  "/order/:orderId/refund",
  requireRole("admin"),
  validate({ body: refundSchema }),
  paymentController.refundPayment
);

router.get("/order/:orderId/invoice", paymentController.downloadInvoice);

export default router;
