import crypto from "crypto";
import { getActiveDb } from "@/server/db";
import { mutateLocalDb, readLocalDb } from "@/server/db/localStore";
import { ConversionModel, type IConversionDoc } from "@/server/db/models/Conversion";
import type { ConversionRecord } from "@/shared/types";

function fromMongo(doc: IConversionDoc): ConversionRecord {
  return {
    id: doc._id,
    userId: doc.userId,
    isGuest: Boolean(doc.isGuest),
    originalName: doc.originalName,
    originalSize: doc.originalSize,
    outputFileName: doc.outputFileName,
    outputSize: doc.outputSize,
    fromFormat: doc.fromFormat,
    toFormat: doc.toFormat,
    tool: doc.tool,
    engine: doc.engine,
    durationMs: doc.durationMs,
    status: doc.status,
    errorMessage: doc.errorMessage,
    storedFileName: doc.storedFileName,
    downloadUrl: doc.downloadUrl,
    mimeType: doc.mimeType,
    createdAt: doc.createdAt instanceof Date ? doc.createdAt.toISOString() : String(doc.createdAt),
    expiresAt: doc.expiresAt instanceof Date ? doc.expiresAt.toISOString() : String(doc.expiresAt),
  };
}

export const conversionRepo = {
  async create(input: Omit<ConversionRecord, "id">): Promise<ConversionRecord> {
    const id = `conv-${crypto.randomBytes(6).toString("hex")}`;
    const record: ConversionRecord = { id, ...input };
    const { driver } = await getActiveDb();
    if (driver === "mongodb") {
      const doc = await ConversionModel.create({
        _id: id,
        ...input,
        createdAt: new Date(input.createdAt),
        expiresAt: new Date(input.expiresAt),
      });
      return fromMongo(doc.toObject());
    }
    return mutateLocalDb((db) => {
      db.conversions.push(record);
      return record;
    });
  },

  async listByUser(userId: string, limit = 100): Promise<ConversionRecord[]> {
    const { driver } = await getActiveDb();
    if (driver === "mongodb") {
      const docs = await ConversionModel.find({ userId })
        .sort({ createdAt: -1 })
        .limit(limit)
        .lean<IConversionDoc[]>();
      return docs.map(fromMongo);
    }
    return readLocalDb()
      .conversions.filter((c) => c.userId === userId)
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
      .slice(0, limit);
  },

  async listAll(limit = 500): Promise<ConversionRecord[]> {
    const { driver } = await getActiveDb();
    if (driver === "mongodb") {
      const docs = await ConversionModel.find()
        .sort({ createdAt: -1 })
        .limit(limit)
        .lean<IConversionDoc[]>();
      return docs.map(fromMongo);
    }
    return [...readLocalDb().conversions]
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
      .slice(0, limit);
  },

  async findById(id: string): Promise<ConversionRecord | null> {
    const { driver } = await getActiveDb();
    if (driver === "mongodb") {
      const doc = await ConversionModel.findById(id).lean<IConversionDoc | null>();
      return doc ? fromMongo(doc) : null;
    }
    return readLocalDb().conversions.find((c) => c.id === id) || null;
  },

  async count(): Promise<number> {
    const { driver } = await getActiveDb();
    if (driver === "mongodb") return ConversionModel.countDocuments();
    return readLocalDb().conversions.length;
  },

  async deleteById(id: string): Promise<ConversionRecord | null> {
    const { driver } = await getActiveDb();
    if (driver === "mongodb") {
      const doc = await ConversionModel.findByIdAndDelete(id).lean<IConversionDoc | null>();
      return doc ? fromMongo(doc) : null;
    }
    return mutateLocalDb((db) => {
      const idx = db.conversions.findIndex((c) => c.id === id);
      if (idx === -1) return null;
      const [removed] = db.conversions.splice(idx, 1);
      return removed;
    });
  },

  async clearByUser(userId: string): Promise<ConversionRecord[]> {
    const { driver } = await getActiveDb();
    if (driver === "mongodb") {
      const existing = await ConversionModel.find({ userId }).lean<IConversionDoc[]>();
      await ConversionModel.deleteMany({ userId });
      return existing.map(fromMongo);
    }
    return mutateLocalDb((db) => {
      const removed = db.conversions.filter((c) => c.userId === userId);
      db.conversions = db.conversions.filter((c) => c.userId !== userId);
      return removed;
    });
  },
};
