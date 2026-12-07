import { Schema, model, Types, type InferSchemaType } from "mongoose";

const categorySchema = new Schema(
  {
    // No standalone index — the compound unique index below (restaurant+name)
    // already covers restaurant-only lookups as a prefix.
    restaurant: { type: Types.ObjectId, ref: "Restaurant", required: true },
    name: { type: String, required: true, trim: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

categorySchema.index({ restaurant: 1, name: 1 }, { unique: true });

export type CategoryDocument = InferSchemaType<typeof categorySchema>;
export default model("Category", categorySchema);
