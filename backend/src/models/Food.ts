import { Schema, model, Types, type InferSchemaType } from "mongoose";

const foodSchema = new Schema(
  {
    // No standalone index on `restaurant` — the compound index below
    // (restaurant+isAvailable) covers restaurant-only lookups as a prefix.
    restaurant: { type: Types.ObjectId, ref: "Restaurant", required: true },
    category: { type: Types.ObjectId, ref: "Category", required: true, index: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    price: { type: Number, required: true, min: 0 },
    discountPrice: { type: Number, min: 0 },
    image: { type: String, required: true },
    isVeg: { type: Boolean, default: true },
    isBestseller: { type: Boolean, default: false },
    isAvailable: { type: Boolean, default: true },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

foodSchema.index({ name: "text" });
foodSchema.index({ restaurant: 1, isAvailable: 1 });

export type FoodDocument = InferSchemaType<typeof foodSchema>;
export default model("Food", foodSchema);
