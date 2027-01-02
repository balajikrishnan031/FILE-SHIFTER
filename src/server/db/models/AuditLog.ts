import mongoose, { Schema, type Model } from "mongoose";

export interface IAuditLogDoc {
  _id: string;
  actorId: string;
  actorEmail: string;
  action: string;
  details: string;
  createdAt: Date;
}

const AuditLogSchema = new Schema<IAuditLogDoc>({
  _id: { type: String, required: true },
  actorId: { type: String, required: true, index: true },
  actorEmail: { type: String, required: true },
  action: { type: String, required: true, index: true },
  details: { type: String, default: "" },
  createdAt: { type: Date, default: Date.now },
});

// MongoDB TTL index: retain audit logs for 90 days so free-tier storage never fills up.
AuditLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 90 });

export const AuditLogModel: Model<IAuditLogDoc> =
  mongoose.models.ShifterAuditLog ||
  mongoose.model<IAuditLogDoc>("ShifterAuditLog", AuditLogSchema, "audit_logs");
