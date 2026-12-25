import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const itemSchema = new Schema(
  {
    categoryId: { type: Schema.Types.ObjectId, ref: "Category", required: true, index: true },
    title: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
    imageUrl: { type: String, trim: true },
    price: { type: Number },
    notes: { type: String, trim: true },
    purchased: { type: Boolean, default: false },
    purchasedAt: { type: Date },
    likes: { type: [{ type: Schema.Types.ObjectId, ref: "User" }], default: [] },
    dislikes: { type: [{ type: Schema.Types.ObjectId, ref: "User" }], default: [] },
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

export type ItemDocument = InferSchemaType<typeof itemSchema> & { _id: mongoose.Types.ObjectId };

export const Item: Model<ItemDocument> =
  (mongoose.models.Item as Model<ItemDocument>) || mongoose.model<ItemDocument>("Item", itemSchema);
