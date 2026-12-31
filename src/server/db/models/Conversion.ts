import mongoose, { Schema, type Model } from "mongoose";

export interface IConversionDoc {
  _id: string;
  userId: string;
  isGuest: boolean;
  originalName: string;
  originalSize: number;
  outputFileName: string;
  outputSize: number;
  fromFormat: string;
  toFormat: string;
  tool?: string;
  engine: string;
  durationMs: number;
  status: "pending" | "processing" | "completed" | "failed";
  errorMessage?: string;
  storedFileName: string;
  downloadUrl: string;
  mimeType: string;
  createdAt: Date;
  expiresAt: Date;
}

const ConversionSchema = new Schema<IConversionDoc>({
  _id: { type: String, required: true },
  userId: { type: String, required: true, index: true },
  isGuest: { type: Boolean, default: false },
  originalName: { type: String, required: true },
  originalSize: { type: Number, required: true },
  outputFileName: { type: String, required: true },
  outputSize: { type: Number, required: true },
  fromFormat: { type: String, required: true, index: true },
  toFormat: { type: String, required: true, index: true },
  tool: { type: String },
  engine: { type: String, default: "native" },
  durationMs: { type: Number, default: 0 },
  status: {
    type: String,
    enum: ["pending", "processing", "completed", "failed"],
    default: "completed",
    index: true,
  },
  errorMessage: { type: String },
  storedFileName: { type: String, required: true },
  downloadUrl: { type: String, required: true },
  mimeType: { type: String, required: true },
  createdAt: { type: Date, default: Date.now, index: true },
  expiresAt: { type: Date, required: true, index: true },
});

ConversionSchema.index({ userId: 1, createdAt: -1 });

export const ConversionModel: Model<IConversionDoc> =
  mongoose.models.ShifterConversion ||
  mongoose.model<IConversionDoc>("ShifterConversion", ConversionSchema, "conversions");
