import crypto from "crypto";
import Payment from "@/models/Payment";
import Order from "@/models/Order";
import User from "@/models/User";
import { catchAsync } from "@/utils/catchAsync";
import { sendSuccess } from "@/utils/ApiResponse";
import { ApiError } from "@/utils/ApiError";
import { razorpay, stripe, isRazorpayConfigured, isStripeConfigured } from "@/config/payments";
import { env } from "@/config/env";
import { streamInvoicePdf } from "@/utils/invoice";
import { logger } from "@/config/logger";

/**
 * Creates the Payment record for an order. Cash-on-delivery orders are
 * trivially "captured" on creation since no gateway is involved.
 */
export const createPayment = catchAsync(async (req, res) => {
  const { orderId } = req.body;

  const order = await Order.findOne({ _id: orderId, customer: req.auth!.sub });
  if (!order) throw ApiError.notFound("Order not found");

  const existing = await Payment.findOne({ order: order.id });
  if (existing) throw ApiError.conflict("A payment record already exists for this order");

  const payment = await Payment.create({
    order: order.id,
    provider: order.paymentMethod === "cod" ? "cod" : "razorpay",
    amount: order.total,
    status: order.paymentMethod === "cod" ? "captured" : "pending",
  });

  order.payment = payment.id;
  await order.save();

  sendSuccess(res, 201, payment);
});

export const getPaymentForOrder = catchAsync(async (req, res) => {
  const payment = await Payment.findOne({ order: req.params.orderId });
  if (!payment) throw ApiError.notFound("Payment record not found");
  sendSuccess(res, 200, payment);
});

/**
 * Creates a real Razorpay order for the given order's total. The frontend
 * uses the returned `razorpayOrderId` + `keyId` to open Razorpay's Checkout
 * widget; the customer never sees or handles the key secret.
 */
export const createRazorpayOrder = catchAsync(async (req, res) => {
  if (!isRazorpayConfigured || !razorpay) {
    throw new ApiError(503, "Razorpay isn't configured on this server yet — set RAZORPAY_KEY_ID/SECRET.");
  }

  const { orderId } = req.body;
  const order = await Order.findOne({ _id: orderId, customer: req.auth!.sub });
  if (!order) throw ApiError.notFound("Order not found");

  const razorpayOrder = await razorpay.orders.create({
    amount: Math.round(order.total * 100), // paise
    currency: "INR",
    receipt: order.orderNumber,
    notes: { orderId: order.id },
  });

  const payment = await Payment.findOneAndUpdate(
    { order: order.id },
    { $set: { provider: "razorpay", providerOrderId: razorpayOrder.id, amount: order.total, status: "pending" } },
    { upsert: true, new: true }
  );
  order.payment = payment.id;
  await order.save();

  sendSuccess(res, 201, {
    razorpayOrderId: razorpayOrder.id,
    amount: razorpayOrder.amount,
    currency: razorpayOrder.currency,
    keyId: env.RAZORPAY_KEY_ID,
  });
});

/**
 * Verifies the HMAC-SHA256 signature Razorpay's Checkout widget returns
 * after a successful payment. This is the step that actually confirms the
 * payment is genuine — never trust a "success" callback from the client alone.
 */
export const verifyRazorpayPayment = catchAsync(async (req, res) => {
  if (!isRazorpayConfigured) throw new ApiError(503, "Razorpay isn't configured on this server yet.");

  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  const expectedSignature = crypto
    .createHmac("sha256", env.RAZORPAY_KEY_SECRET!)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest("hex");

  if (expectedSignature !== razorpay_signature) {
    await Payment.findOneAndUpdate(
      { providerOrderId: razorpay_order_id },
      { $set: { status: "failed", failureReason: "Signature verification failed" } }
    );
    throw ApiError.badRequest("Payment verification failed");
  }

  const payment = await Payment.findOneAndUpdate(
    { providerOrderId: razorpay_order_id },
    { $set: { status: "captured", providerPaymentId: razorpay_payment_id, providerSignature: razorpay_signature } },
    { new: true }
  );
  if (!payment) throw ApiError.notFound("Payment record not found for this Razorpay order");

  await Order.findByIdAndUpdate(payment.order, { $set: { status: "confirmed" } });

  sendSuccess(res, 200, { message: "Payment verified", payment });
});

/** Raw-body Razorpay webhook — a fallback confirmation path independent of the client callback. */
export const razorpayWebhook = catchAsync(async (req, res) => {
  if (!env.RAZORPAY_WEBHOOK_SECRET) return res.status(503).end();

  const signature = req.headers["x-razorpay-signature"] as string | undefined;
  const expected = crypto
    .createHmac("sha256", env.RAZORPAY_WEBHOOK_SECRET)
    .update(req.body as Buffer)
    .digest("hex");

  if (!signature || signature !== expected) {
    logger.warn("Razorpay webhook signature mismatch");
    return res.status(400).json({ success: false, message: "Invalid signature" });
  }

  const event = JSON.parse((req.body as Buffer).toString("utf8"));

  if (event.event === "payment.captured") {
    const razorpayOrderId = event.payload.payment.entity.order_id;
    await Payment.findOneAndUpdate({ providerOrderId: razorpayOrderId }, { $set: { status: "captured" } });
  } else if (event.event === "payment.failed") {
    const razorpayOrderId = event.payload.payment.entity.order_id;
    await Payment.findOneAndUpdate(
      { providerOrderId: razorpayOrderId },
      { $set: { status: "failed", failureReason: event.payload.payment.entity.error_description } }
    );
  }

  res.status(200).json({ received: true });
});

/** Creates a Stripe PaymentIntent — the frontend confirms it client-side with Stripe.js/Elements. */
export const createStripeIntent = catchAsync(async (req, res) => {
  if (!isStripeConfigured || !stripe) {
    throw new ApiError(503, "Stripe isn't configured on this server yet — set STRIPE_SECRET_KEY.");
  }

  const { orderId } = req.body;
  const order = await Order.findOne({ _id: orderId, customer: req.auth!.sub });
  if (!order) throw ApiError.notFound("Order not found");

  const intent = await stripe.paymentIntents.create({
    amount: Math.round(order.total * 100),
    currency: "inr",
    metadata: { orderId: order.id, orderNumber: order.orderNumber },
  });

  const payment = await Payment.findOneAndUpdate(
    { order: order.id },
    { $set: { provider: "stripe", providerOrderId: intent.id, amount: order.total, status: "pending" } },
    { upsert: true, new: true }
  );
  order.payment = payment.id;
  await order.save();

  sendSuccess(res, 201, { clientSecret: intent.client_secret });
});

/** Raw-body Stripe webhook — the source of truth for whether a Stripe payment actually succeeded. */
export const stripeWebhook = catchAsync(async (req, res) => {
  if (!isStripeConfigured || !stripe || !env.STRIPE_WEBHOOK_SECRET) return res.status(503).end();

  const signature = req.headers["stripe-signature"] as string;

  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body as Buffer, signature, env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    logger.warn(`Stripe webhook signature verification failed: ${err}`);
    return res.status(400).send(`Webhook signature verification failed`);
  }

  if (event.type === "payment_intent.succeeded") {
    const intent = event.data.object as { id: string };
    await Payment.findOneAndUpdate({ providerOrderId: intent.id }, { $set: { status: "captured" } });
    const payment = await Payment.findOne({ providerOrderId: intent.id });
    if (payment) await Order.findByIdAndUpdate(payment.order, { $set: { status: "confirmed" } });
  } else if (event.type === "payment_intent.payment_failed") {
    const intent = event.data.object as { id: string; last_payment_error?: { message?: string } };
    await Payment.findOneAndUpdate(
      { providerOrderId: intent.id },
      { $set: { status: "failed", failureReason: intent.last_payment_error?.message } }
    );
  }

  res.status(200).json({ received: true });
});

/**
 * Refunds — calls the real gateway's refund API when configured, otherwise
 * just records the refund on our side (e.g. for COD orders, where there's
 * no gateway transaction to reverse).
 */
export const refundPayment = catchAsync(async (req, res) => {
  const { amount } = req.body as { amount: number };
  const payment = await Payment.findOne({ order: req.params.orderId });
  if (!payment) throw ApiError.notFound("Payment record not found");

  let refundId: string | undefined;

  if (payment.provider === "razorpay" && isRazorpayConfigured && razorpay && payment.providerPaymentId) {
    const refund = await razorpay.payments.refund(payment.providerPaymentId, { amount: Math.round(amount * 100) });
    refundId = refund.id;
  } else if (payment.provider === "stripe" && isStripeConfigured && stripe && payment.providerPaymentId) {
    const refund = await stripe.refunds.create({
      payment_intent: payment.providerPaymentId,
      amount: Math.round(amount * 100),
    });
    refundId = refund.id;
  }

  payment.status = "refunded";
  payment.refundedAmount = amount;
  if (refundId) payment.refundId = refundId;
  await payment.save();

  sendSuccess(res, 200, payment);
});

/** Streams a PDF invoice for an order the caller is entitled to see. */
export const downloadInvoice = catchAsync(async (req, res) => {
  const order = await Order.findById(req.params.orderId).populate("restaurant", "name");
  if (!order) throw ApiError.notFound("Order not found");

  const { sub, role } = req.auth!;

  if (role === "customer" && order.customer.toString() !== sub) throw ApiError.forbidden();
  if (role === "restaurant") {
    const user = await User.findById(sub);
    if (user?.restaurant?.toString() !== order.restaurant.id.toString()) throw ApiError.forbidden();
  }
  if (role === "delivery") throw ApiError.forbidden();
  // admin passes through unrestricted

  streamInvoicePdf(res, order);
});
