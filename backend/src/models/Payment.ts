import { Schema, model, Types, type InferSchemaType } from "mongoose";

const paymentSchema = new Schema(
  {
    order: { type: Types.ObjectId, ref: "Order", required: true, unique: true },
    provider: { type: String, enum: ["razorpay", "stripe", "cod"], required: true },
    providerOrderId: { type: String },
    providerPaymentId: { type: String },
    providerSignature: { type: String, select: false },
    amount: { type: Number, required: true },
    currency: { type: String, default: "INR" },
    status: { type: String, enum: ["pending", "authorized", "captured", "failed", "refunded"], default: "pending" },
    refundId: { type: String },
    refundedAmount: { type: Number, default: 0 },
    failureReason: { type: String },
  },
  { timestamps: true }
);

export type PaymentDocument = InferSchemaType<typeof paymentSchema>;
export default model("Payment", paymentSchema);
