import crypto from "crypto";
import { getActiveDb } from "@/server/db";
import { mutateLocalDb, readLocalDb } from "@/server/db/localStore";
import { AuditLogModel, type IAuditLogDoc } from "@/server/db/models/AuditLog";
import type { AuditLogRecord } from "@/shared/types";

function fromMongo(doc: IAuditLogDoc): AuditLogRecord {
  return {
    id: doc._id,
    actorId: doc.actorId,
    actorEmail: doc.actorEmail,
    action: doc.action as AuditLogRecord["action"],
    details: doc.details,
    createdAt: doc.createdAt instanceof Date ? doc.createdAt.toISOString() : String(doc.createdAt),
  };
}

export const auditRepo = {
  async log(entry: Omit<AuditLogRecord, "id" | "createdAt">): Promise<void> {
    const record: AuditLogRecord = {
      id: `log-${crypto.randomBytes(6).toString("hex")}`,
      actorId: entry.actorId,
      actorEmail: entry.actorEmail,
      action: entry.action,
      details: entry.details,
      createdAt: new Date().toISOString(),
    };
    try {
      const { driver } = await getActiveDb();
      if (driver === "mongodb") {
        await AuditLogModel.create({
          _id: record.id,
          ...entry,
          createdAt: new Date(record.createdAt),
        });
        return;
      }
      mutateLocalDb((db) => {
        db.auditLogs.push(record);
      });
    } catch (err) {
      console.error("[AuditLog] Failed to write audit entry:", err);
    }
  },

  async listRecent(limit = 25): Promise<AuditLogRecord[]> {
    const { driver } = await getActiveDb();
    if (driver === "mongodb") {
      const docs = await AuditLogModel.find()
        .sort({ createdAt: -1 })
        .limit(limit)
        .lean<IAuditLogDoc[]>();
      return docs.map(fromMongo);
    }
    return [...readLocalDb().auditLogs]
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
      .slice(0, limit);
  },
};
