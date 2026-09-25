import { Schema, model, Types, type InferSchemaType } from "mongoose";

const chatMessageSchema = new Schema(
  {
    sender: { type: Types.ObjectId, required: true },
    senderRole: { type: String, enum: ["customer", "delivery", "restaurant"], required: true },
    text: { type: String, required: true },
    sentAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const chatSchema = new Schema(
  {
    order: { type: Types.ObjectId, ref: "Order", required: true, unique: true },
    messages: { type: [chatMessageSchema], default: [] },
  },
  { timestamps: true }
);

export type ChatDocument = InferSchemaType<typeof chatSchema>;
export default model("Chat", chatSchema);
