import mongoose, { Schema, type Model } from "mongoose";

export interface IOtpVerificationDoc {
  _id: string; // normalized email
  name: string;
  otpHash: string;
  attempts: number;
  createdAt: Date;
  expiresAt: Date;
}

const OtpVerificationSchema = new Schema<IOtpVerificationDoc>({
  _id: { type: String, required: true, lowercase: true, trim: true },
  name: { type: String, required: true, trim: true },
  otpHash: { type: String, required: true },
  attempts: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  expiresAt: { type: Date, required: true },
});

// Automatically purge expired OTP records in MongoDB Atlas.
OtpVerificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const OtpVerificationModel: Model<IOtpVerificationDoc> =
  mongoose.models.ShifterOtpVerification ||
  mongoose.model<IOtpVerificationDoc>(
    "ShifterOtpVerification",
    OtpVerificationSchema,
    "otp_verifications"
  );
