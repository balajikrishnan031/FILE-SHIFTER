import mongoose, { Schema, type Model } from "mongoose";

export interface IUserDoc {
  _id: string;
  name: string;
  email: string;
  passwordHash: string;
  avatar: string;
  role: "user" | "admin";
  plan: "Free" | "Pro";
  totalConversions: number;
  storageUsedBytes: number;
  defaultQuality: number;
  favoriteTools: string[];
  createdAt: Date;
  lastLoginAt?: Date;
}

const UserSchema = new Schema<IUserDoc>({
  _id: { type: String, required: true },
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  passwordHash: { type: String, required: true },
  avatar: { type: String, default: "" },
  role: { type: String, enum: ["user", "admin"], default: "user", index: true },
  plan: { type: String, enum: ["Free", "Pro"], default: "Free" },
  totalConversions: { type: Number, default: 0 },
  storageUsedBytes: { type: Number, default: 0 },
  defaultQuality: { type: Number, default: 80, min: 10, max: 100 },
  favoriteTools: { type: [String], default: [] },
  createdAt: { type: Date, default: Date.now },
  lastLoginAt: { type: Date },
});

export const UserModel: Model<IUserDoc> =
  mongoose.models.ShifterUser || mongoose.model<IUserDoc>("ShifterUser", UserSchema, "users");
