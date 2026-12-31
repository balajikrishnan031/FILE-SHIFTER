import crypto from "crypto";
import { getActiveDb } from "@/server/db";
import { mutateLocalDb, readLocalDb } from "@/server/db/localStore";
import { UserModel, type IUserDoc } from "@/server/db/models/User";
import type { StoredUserRecord } from "@/server/auth/serialize";
import type { UserPlan, UserRole } from "@/shared/types";

function fromMongo(doc: IUserDoc): StoredUserRecord {
  return {
    id: doc._id,
    name: doc.name,
    email: doc.email,
    passwordHash: doc.passwordHash,
    avatar: doc.avatar,
    role: doc.role,
    plan: doc.plan,
    totalConversions: doc.totalConversions || 0,
    storageUsedBytes: doc.storageUsedBytes || 0,
    defaultQuality: doc.defaultQuality ?? 80,
    favoriteTools: Array.isArray(doc.favoriteTools) ? doc.favoriteTools : [],
    createdAt: doc.createdAt instanceof Date ? doc.createdAt.toISOString() : String(doc.createdAt),
    lastLoginAt: doc.lastLoginAt ? new Date(doc.lastLoginAt).toISOString() : undefined,
  };
}

export const userRepo = {
  async findByEmail(email: string): Promise<StoredUserRecord | null> {
    const normalized = email.trim().toLowerCase();
    const { driver } = await getActiveDb();
    if (driver === "mongodb") {
      const doc = await UserModel.findOne({ email: normalized }).lean<IUserDoc | null>();
      return doc ? fromMongo(doc) : null;
    }
    const db = readLocalDb();
    return db.users.find((u) => u.email.toLowerCase() === normalized) || null;
  },

  async findById(id: string): Promise<StoredUserRecord | null> {
    const { driver } = await getActiveDb();
    if (driver === "mongodb") {
      const doc = await UserModel.findById(id).lean<IUserDoc | null>();
      return doc ? fromMongo(doc) : null;
    }
    const db = readLocalDb();
    return db.users.find((u) => u.id === id) || null;
  },

  async listAll(): Promise<StoredUserRecord[]> {
    const { driver } = await getActiveDb();
    if (driver === "mongodb") {
      const docs = await UserModel.find().sort({ createdAt: -1 }).lean<IUserDoc[]>();
      return docs.map(fromMongo);
    }
    const db = readLocalDb();
    return [...db.users].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  },

  async count(): Promise<number> {
    const { driver } = await getActiveDb();
    if (driver === "mongodb") {
      return UserModel.countDocuments();
    }
    return readLocalDb().users.length;
  },

  async create(input: {
    name: string;
    email: string;
    passwordHash: string;
    role?: UserRole;
    plan?: UserPlan;
    avatar?: string;
  }): Promise<StoredUserRecord> {
    const now = new Date();
    const record: StoredUserRecord = {
      id: `usr-${crypto.randomBytes(6).toString("hex")}`,
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      passwordHash: input.passwordHash,
      avatar:
        input.avatar ||
        `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(input.email.trim().toLowerCase())}`,
      role: input.role || "user",
      plan: input.plan || "Free",
      totalConversions: 0,
      storageUsedBytes: 0,
      defaultQuality: 80,
      createdAt: now.toISOString(),
      lastLoginAt: now.toISOString(),
    };

    const { driver } = await getActiveDb();
    if (driver === "mongodb") {
      const doc = await UserModel.create({
        _id: record.id,
        name: record.name,
        email: record.email,
        passwordHash: record.passwordHash,
        avatar: record.avatar,
        role: record.role,
        plan: record.plan,
        totalConversions: 0,
        storageUsedBytes: 0,
        defaultQuality: 80,
        createdAt: now,
        lastLoginAt: now,
      });
      return fromMongo(doc.toObject());
    }

    return mutateLocalDb((db) => {
      db.users.push(record);
      return record;
    });
  },

  async updateProfile(
    id: string,
    patch: Partial<
      Pick<
        StoredUserRecord,
        "name" | "avatar" | "defaultQuality" | "favoriteTools" | "passwordHash" | "lastLoginAt"
      >
    >
  ): Promise<StoredUserRecord | null> {
    const { driver } = await getActiveDb();
    if (driver === "mongodb") {
      const update: Record<string, unknown> = {};
      if (patch.name !== undefined) update.name = patch.name.trim();
      if (patch.avatar !== undefined) update.avatar = patch.avatar;
      if (patch.defaultQuality !== undefined) update.defaultQuality = patch.defaultQuality;
      if (patch.favoriteTools !== undefined) update.favoriteTools = patch.favoriteTools;
      if (patch.passwordHash !== undefined) update.passwordHash = patch.passwordHash;
      if (patch.lastLoginAt !== undefined) update.lastLoginAt = new Date(patch.lastLoginAt);
      const doc = await UserModel.findByIdAndUpdate(id, { $set: update }, { new: true }).lean<IUserDoc | null>();
      return doc ? fromMongo(doc) : null;
    }

    return mutateLocalDb((db) => {
      const idx = db.users.findIndex((u) => u.id === id);
      if (idx === -1) return null;
      const existing = db.users[idx];
      db.users[idx] = {
        ...existing,
        ...(patch.name !== undefined ? { name: patch.name.trim() } : {}),
        ...(patch.avatar !== undefined ? { avatar: patch.avatar } : {}),
        ...(patch.defaultQuality !== undefined ? { defaultQuality: patch.defaultQuality } : {}),
        ...(patch.favoriteTools !== undefined ? { favoriteTools: patch.favoriteTools } : {}),
        ...(patch.passwordHash !== undefined ? { passwordHash: patch.passwordHash } : {}),
        ...(patch.lastLoginAt !== undefined ? { lastLoginAt: patch.lastLoginAt } : {}),
      };
      return db.users[idx];
    });
  },

  async incrementUsage(id: string, bytesDelta: number): Promise<void> {
    const { driver } = await getActiveDb();
    if (driver === "mongodb") {
      await UserModel.findByIdAndUpdate(id, {
        $inc: { totalConversions: 1, storageUsedBytes: bytesDelta },
      });
      return;
    }
    mutateLocalDb((db) => {
      const user = db.users.find((u) => u.id === id);
      if (user) {
        user.totalConversions = (user.totalConversions || 0) + 1;
        user.storageUsedBytes = Math.max(0, (user.storageUsedBytes || 0) + bytesDelta);
      }
    });
  },
};
