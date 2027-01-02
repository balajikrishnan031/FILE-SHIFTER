import mongoose, { Schema, type Model } from "mongoose";

export interface IShareLinkDoc {
  _id: string; // token
  storedFileName: string;
  displayFileName: string;
  fileSizeBytes: number;
  mimeType: string;
  createdBy: string;
  downloads: number;
  maxDownloads: number;
  createdAt: Date;
  expiresAt: Date;
}

const ShareLinkSchema = new Schema<IShareLinkDoc>({
  _id: { type: String, required: true },
  storedFileName: { type: String, required: true },
  displayFileName: { type: String, required: true },
  fileSizeBytes: { type: Number, required: true },
  mimeType: { type: String, required: true },
  createdBy: { type: String, default: "guest" },
  downloads: { type: Number, default: 0 },
  maxDownloads: { type: Number, default: 25 },
  createdAt: { type: Date, default: Date.now },
  expiresAt: { type: Date, required: true },
});

// MongoDB TTL index: automatically purges expired share links to keep the 512 MB free tier clean.
ShareLinkSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const ShareLinkModel: Model<IShareLinkDoc> =
  mongoose.models.ShifterShareLink ||
  mongoose.model<IShareLinkDoc>("ShifterShareLink", ShareLinkSchema, "share_links");
