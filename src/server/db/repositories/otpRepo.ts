import { getActiveDb } from "@/server/db";
import { mutateLocalDb, readLocalDb, type LocalOtpRecord } from "@/server/db/localStore";
import { OtpVerificationModel, type IOtpVerificationDoc } from "@/server/db/models/OtpVerification";

export interface OtpRecord {
  email: string;
  name: string;
  otpHash: string;
  attempts: number;
  createdAt: string;
  expiresAt: string;
}

function fromMongo(doc: IOtpVerificationDoc): OtpRecord {
  return {
    email: doc._id,
    name: doc.name,
    otpHash: doc.otpHash,
    attempts: doc.attempts || 0,
    createdAt: doc.createdAt instanceof Date ? doc.createdAt.toISOString() : String(doc.createdAt),
    expiresAt: doc.expiresAt instanceof Date ? doc.expiresAt.toISOString() : String(doc.expiresAt),
  };
}

export const otpRepo = {
  async upsert(email: string, name: string, otpHash: string, ttlMinutes: number): Promise<void> {
    const normalized = email.trim().toLowerCase();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + ttlMinutes * 60 * 1000);
    const { driver } = await getActiveDb();

    if (driver === "mongodb") {
      await OtpVerificationModel.findByIdAndUpdate(
        normalized,
        {
          _id: normalized,
          name: name.trim(),
          otpHash,
          attempts: 0,
          createdAt: now,
          expiresAt,
        },
        { upsert: true, new: true }
      );
      return;
    }

    mutateLocalDb((db) => {
      const list: LocalOtpRecord[] = (db.otps || []).filter(
        (o) => o.email !== normalized && new Date(o.expiresAt).getTime() > Date.now()
      );
      list.push({
        email: normalized,
        name: name.trim(),
        otpHash,
        attempts: 0,
        createdAt: now.toISOString(),
        expiresAt: expiresAt.toISOString(),
      });
      db.otps = list;
    });
  },

  async findByEmail(email: string): Promise<OtpRecord | null> {
    const normalized = email.trim().toLowerCase();
    const { driver } = await getActiveDb();
    if (driver === "mongodb") {
      const doc = await OtpVerificationModel.findById(normalized).lean<IOtpVerificationDoc | null>();
      if (!doc) return null;
      return fromMongo(doc);
    }
    const db = readLocalDb();
    return (db.otps || []).find((o) => o.email === normalized) || null;
  },

  async incrementAttempts(email: string): Promise<number> {
    const normalized = email.trim().toLowerCase();
    const { driver } = await getActiveDb();
    if (driver === "mongodb") {
      const doc = await OtpVerificationModel.findByIdAndUpdate(
        normalized,
        { $inc: { attempts: 1 } },
        { new: true }
      ).lean<IOtpVerificationDoc | null>();
      return doc?.attempts || 0;
    }
    let next = 0;
    mutateLocalDb((db) => {
      const item = (db.otps || []).find((o) => o.email === normalized);
      if (item) {
        item.attempts = (item.attempts || 0) + 1;
        next = item.attempts;
      }
    });
    return next;
  },

  async delete(email: string): Promise<void> {
    const normalized = email.trim().toLowerCase();
    const { driver } = await getActiveDb();
    if (driver === "mongodb") {
      await OtpVerificationModel.findByIdAndDelete(normalized);
      return;
    }
    mutateLocalDb((db) => {
      db.otps = (db.otps || []).filter((o) => o.email !== normalized);
    });
  },
};
