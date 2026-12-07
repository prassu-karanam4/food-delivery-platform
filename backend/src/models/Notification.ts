import { Schema, model, Types, type InferSchemaType } from "mongoose";

const notificationSchema = new Schema(
  {
    // No standalone index — the compound index below (recipientId+isRead+createdAt)
    // covers recipientId-only lookups as a prefix.
    recipientId: { type: Types.ObjectId, required: true },
    recipientRole: { type: String, enum: ["customer", "restaurant", "delivery", "admin"], required: true },
    type: {
      type: String,
      enum: ["order-update", "promotion", "support", "payout", "system"],
      required: true,
    },
    title: { type: String, required: true },
    body: { type: String, required: true },
    relatedOrder: { type: Types.ObjectId, ref: "Order" },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

notificationSchema.index({ recipientId: 1, isRead: 1, createdAt: -1 });

export type NotificationDocument = InferSchemaType<typeof notificationSchema>;
export default model("Notification", notificationSchema);
