import crypto from "crypto";
import { getActiveDb } from "@/server/db";
import { mutateLocalDb, readLocalDb } from "@/server/db/localStore";
import { ShareLinkModel, type IShareLinkDoc } from "@/server/db/models/ShareLink";
import type { ShareLinkRecord } from "@/shared/types";

function fromMongo(doc: IShareLinkDoc): ShareLinkRecord {
  return {
    token: doc._id,
    storedFileName: doc.storedFileName,
    displayFileName: doc.displayFileName,
    fileSizeBytes: doc.fileSizeBytes,
    mimeType: doc.mimeType,
    createdBy: doc.createdBy,
    downloads: doc.downloads || 0,
    maxDownloads: doc.maxDownloads || 25,
    createdAt: doc.createdAt instanceof Date ? doc.createdAt.toISOString() : String(doc.createdAt),
    expiresAt: doc.expiresAt instanceof Date ? doc.expiresAt.toISOString() : String(doc.expiresAt),
  };
}

export const shareRepo = {
  async create(input: {
    storedFileName: string;
    displayFileName: string;
    fileSizeBytes: number;
    mimeType: string;
    createdBy: string;
    ttlHours?: number;
    maxDownloads?: number;
  }): Promise<ShareLinkRecord> {
    const token = crypto.randomBytes(12).toString("base64url");
    const now = new Date();
    const ttlHours = Math.min(168, Math.max(1, input.ttlHours || 24));
    const expiresAt = new Date(now.getTime() + ttlHours * 60 * 60 * 1000);
    const record: ShareLinkRecord = {
      token,
      storedFileName: input.storedFileName,
      displayFileName: input.displayFileName,
      fileSizeBytes: input.fileSizeBytes,
      mimeType: input.mimeType,
      createdBy: input.createdBy,
      downloads: 0,
      maxDownloads: Math.min(100, Math.max(1, input.maxDownloads || 25)),
      createdAt: now.toISOString(),
      expiresAt: expiresAt.toISOString(),
    };

    const { driver } = await getActiveDb();
    if (driver === "mongodb") {
      await ShareLinkModel.create({
        _id: token,
        storedFileName: record.storedFileName,
        displayFileName: record.displayFileName,
        fileSizeBytes: record.fileSizeBytes,
        mimeType: record.mimeType,
        createdBy: record.createdBy,
        downloads: 0,
        maxDownloads: record.maxDownloads,
        createdAt: now,
        expiresAt,
      });
      return record;
    }

    return mutateLocalDb((db) => {
      db.shares.push(record);
      return record;
    });
  },

  async findByToken(token: string): Promise<ShareLinkRecord | null> {
    const { driver } = await getActiveDb();
    if (driver === "mongodb") {
      const doc = await ShareLinkModel.findById(token).lean<IShareLinkDoc | null>();
      return doc ? fromMongo(doc) : null;
    }
    return readLocalDb().shares.find((s) => s.token === token) || null;
  },

  async incrementDownload(token: string): Promise<void> {
    const { driver } = await getActiveDb();
    if (driver === "mongodb") {
      await ShareLinkModel.findByIdAndUpdate(token, { $inc: { downloads: 1 } });
      return;
    }
    mutateLocalDb((db) => {
      const s = db.shares.find((x) => x.token === token);
      if (s) s.downloads += 1;
    });
  },
};
