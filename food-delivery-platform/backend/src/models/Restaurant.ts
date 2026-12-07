import { Schema, model, Types, type InferSchemaType } from "mongoose";

const geoPointSchema = new Schema(
  {
    type: { type: String, enum: ["Point"], default: "Point" },
    coordinates: { type: [Number], required: true }, // [longitude, latitude]
  },
  { _id: false }
);

const restaurantSchema = new Schema(
  {
    owner: { type: Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String },
    image: { type: String, required: true },
    cuisines: [{ type: String }],
    area: { type: String, required: true },
    location: { type: geoPointSchema, index: "2dsphere" },
    priceForTwo: { type: Number, default: 0 },
    deliveryTimeMinutes: { type: Number, default: 30 },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    ratingCount: { type: Number, default: 0 },
    isPureVeg: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    commissionRate: { type: Number, default: 20, min: 0, max: 100 },
    offerText: { type: String },
  },
  { timestamps: true }
);

restaurantSchema.index({ name: "text", cuisines: "text", area: "text" });

export type RestaurantDocument = InferSchemaType<typeof restaurantSchema>;
export default model("Restaurant", restaurantSchema);
