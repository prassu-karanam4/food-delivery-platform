import { Schema, model, Types, type InferSchemaType } from "mongoose";

const addressSchema = new Schema(
  {
    user: { type: Types.ObjectId, ref: "User", required: true, index: true },
    label: { type: String, enum: ["Home", "Work", "Other"], default: "Home" },
    line1: { type: String, required: true },
    line2: { type: String },
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export type AddressDocument = InferSchemaType<typeof addressSchema>;
export default model("Address", addressSchema);
