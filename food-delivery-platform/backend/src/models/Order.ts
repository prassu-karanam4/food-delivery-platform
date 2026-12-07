import { Schema, model, Types, type InferSchemaType } from "mongoose";

const orderItemSchema = new Schema(
  {
    food: { type: Types.ObjectId, ref: "Food", required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    image: { type: String },
    isVeg: { type: Boolean, default: true },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const orderAddressSchema = new Schema(
  {
    label: { type: String },
    line1: { type: String, required: true },
    line2: { type: String },
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true },
    latitude: { type: Number },
    longitude: { type: Number },
  },
  { _id: false }
);

export const ORDER_STATUSES = [
  "placed",
  "confirmed",
  "preparing",
  "out-for-delivery",
  "delivered",
  "cancelled",
] as const;

const orderSchema = new Schema(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    // No standalone index on `customer`/`restaurant` — the compound indexes
    // below (customer+createdAt, restaurant+status) already cover queries
    // filtering on just the first field, so a separate single-field index
    // would only add write overhead without serving any query these routes
    // actually make.
    customer: { type: Types.ObjectId, ref: "User", required: true },
    restaurant: { type: Types.ObjectId, ref: "Restaurant", required: true },
    deliveryPartner: { type: Types.ObjectId, ref: "DeliveryPartner", default: null, index: true },
    rejectedByPartners: [{ type: Types.ObjectId, ref: "DeliveryPartner" }],

    items: { type: [orderItemSchema], required: true, validate: (v: unknown[]) => v.length > 0 },
    deliveryAddress: { type: orderAddressSchema, required: true },

    subtotal: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    deliveryFee: { type: Number, default: 0 },
    platformFee: { type: Number, default: 0 },
    taxes: { type: Number, default: 0 },
    total: { type: Number, required: true },

    coupon: { type: Types.ObjectId, ref: "Coupon", default: null },
    paymentMethod: { type: String, enum: ["cod", "upi", "card", "wallet"], required: true },
    payment: { type: Types.ObjectId, ref: "Payment" },

    status: { type: String, enum: ORDER_STATUSES, default: "placed", index: true },
    deliveryOtp: { type: String, required: true, select: false },
    statusHistory: [
      {
        status: { type: String, enum: ORDER_STATUSES },
        at: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

orderSchema.index({ restaurant: 1, status: 1 });
orderSchema.index({ customer: 1, createdAt: -1 });

export type OrderDocument = InferSchemaType<typeof orderSchema>;
export default model("Order", orderSchema);
