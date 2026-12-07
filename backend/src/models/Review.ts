import { Schema, model, Types, type InferSchemaType } from "mongoose";

const reviewSchema = new Schema(
  {
    // No standalone index — the compound index below (restaurant+isHidden)
    // covers restaurant-only lookups as a prefix.
    restaurant: { type: Types.ObjectId, ref: "Restaurant", required: true },
    order: { type: Types.ObjectId, ref: "Order", required: true, unique: true },
    customer: { type: Types.ObjectId, ref: "User", required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, trim: true },
    isHidden: { type: Boolean, default: false },
  },
  { timestamps: true }
);

reviewSchema.index({ restaurant: 1, isHidden: 1 });

export type ReviewDocument = InferSchemaType<typeof reviewSchema>;
export default model("Review", reviewSchema);
