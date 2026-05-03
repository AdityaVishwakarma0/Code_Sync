import mongoose, { Schema, type Model, type Document } from "mongoose";

export interface FileDoc extends Document {
  ownerId: mongoose.Types.ObjectId;
  name: string;
  content: string;
  language?: string;
  roomId?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const fileSchema = new Schema<FileDoc>(
  {
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: { type: String, required: true },
    content: { type: String, default: "" },
    language: { type: String },
    roomId: { type: String, default: null, index: true },
  },
  { timestamps: true },
);

export const FileModel: Model<FileDoc> =
  (mongoose.models["File"] as Model<FileDoc>) ||
  mongoose.model<FileDoc>("File", fileSchema);
