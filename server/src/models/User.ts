import mongoose, { Schema, type Model, type Document } from "mongoose";

export interface UserDoc extends Document {
  username: string;
  email?: string;
  passwordHash: string;
  role: "user" | "admin";
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<UserDoc>(
  {
    username: { type: String, required: true, unique: true, index: true },
    email: { type: String, required: false },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["user", "admin"], default: "user" },
  },
  { timestamps: true },
);

export const User: Model<UserDoc> =
  (mongoose.models["User"] as Model<UserDoc>) ||
  mongoose.model<UserDoc>("User", userSchema);
