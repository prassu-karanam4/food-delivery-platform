import { Schema, model, type InferSchemaType } from "mongoose";

const deliveryPartnerSchema = new Schema(
  {
    phoneNumber: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    vehicleType: { type: String, enum: ["bike", "scooter", "bicycle"], default: "bike" },
    vehicleNumber: { type: String },
    isOnline: { type: Boolean, default: false },
    isBlocked: { type: Boolean, default: false },
    currentLocation: {
      type: { type: String, enum: ["Point"], default: "Point" },
      coordinates: { type: [Number], default: [0, 0] },
    },
    rating: { type: Number, default: 5, min: 0, max: 5 },
    totalDeliveries: { type: Number, default: 0 },
    documentsVerified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

deliveryPartnerSchema.index({ currentLocation: "2dsphere" });

export type DeliveryPartnerDocument = InferSchemaType<typeof deliveryPartnerSchema>;
export default model("DeliveryPartner", deliveryPartnerSchema);
