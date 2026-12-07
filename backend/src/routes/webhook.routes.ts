import { Router, raw } from "express";
import * as paymentController from "@/controllers/payment.controller";

const router = Router();

// Signature verification (crypto.createHmac / stripe.webhooks.constructEvent) needs the
// raw, unparsed request body — these routes must NOT go through express.json().
router.post("/razorpay", raw({ type: "application/json" }), paymentController.razorpayWebhook);
router.post("/stripe", raw({ type: "application/json" }), paymentController.stripeWebhook);

export default router;
