import { Schema, model, Types, type InferSchemaType } from "mongoose";

const offerSchema = new Schema(
  {
    restaurant: { type: Types.ObjectId, ref: "Restaurant", required: true, index: true },
    title: { type: String, required: true },
    bannerText: { type: String, required: true },
    isActive: { type: Boolean, default: true },
    startsAt: { type: Date, default: Date.now },
    endsAt: { type: Date },
  },
  { timestamps: true }
);

export type OfferDocument = InferSchemaType<typeof offerSchema>;
export default model("Offer", offerSchema);
