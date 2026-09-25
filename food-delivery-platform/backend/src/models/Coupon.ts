import { Schema, model, Types, type InferSchemaType } from "mongoose";

const couponSchema = new Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true, index: true },
    description: { type: String },
    /** Null restaurant = platform-wide coupon managed by admin; otherwise scoped to one restaurant. */
    restaurant: { type: Types.ObjectId, ref: "Restaurant", default: null },
    discountPercent: { type: Number, required: true, min: 0, max: 100 },
    maxDiscount: { type: Number, required: true, min: 0 },
    minOrderValue: { type: Number, default: 0, min: 0 },
    newUsersOnly: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    validFrom: { type: Date, default: Date.now },
    validTill: { type: Date },
    usageLimit: { type: Number },
    usageCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export type CouponDocument = InferSchemaType<typeof couponSchema>;
export default model("Coupon", couponSchema);
