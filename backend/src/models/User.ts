import { Schema, model, Types, type InferSchemaType } from "mongoose";

const userSchema = new Schema(
  {
    phoneNumber: { type: String, unique: true, sparse: true, index: true },
    name: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true, unique: true, sparse: true },
    photoURL: { type: String },
    language: { type: String, default: "en" },
    /** 'restaurant' users own exactly one Restaurant document via the `restaurant` ref below. */
    /** Only set for 'restaurant' and 'admin' roles — customers authenticate via phone OTP, never a password. */
    passwordHash: { type: String, select: false },
    role: { type: String, enum: ["customer", "restaurant", "admin"], default: "customer" },
    restaurant: { type: Types.ObjectId, ref: "Restaurant" },
    isBlocked: { type: Boolean, default: false },
    addresses: [{ type: Types.ObjectId, ref: "Address" }],
    defaultAddress: { type: Types.ObjectId, ref: "Address" },
    wishlist: [{ type: Types.ObjectId, ref: "Food" }],
    lastLoginAt: { type: Date },
  },
  { timestamps: true }
);

userSchema.index({ createdAt: -1 });

export type UserDocument = InferSchemaType<typeof userSchema>;
export default model("User", userSchema);
