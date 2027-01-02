import fs from "fs";
import path from "path";
import { SERVER_CONFIG } from "@/server/config";
import { hashPassword } from "@/server/auth/password";
import type { StoredUserRecord } from "@/server/auth/serialize";
import type { AuditLogRecord, ConversionRecord, ShareLinkRecord } from "@/shared/types";

export interface LocalOtpRecord {
  email: string;
  name: string;
  otpHash: string;
  attempts: number;
  createdAt: string;
  expiresAt: string;
}

export interface LocalDbSchema {
  version: number;
  users: StoredUserRecord[];
  conversions: ConversionRecord[];
  auditLogs: AuditLogRecord[];
  shares: ShareLinkRecord[];
  otps?: LocalOtpRecord[];
}

function createInitialData(): LocalDbSchema {
  const now = new Date().toISOString();
  return {
    version: 1,
    users: [
      {
        id: "usr-admin-001",
        name: "Admin Balaji",
        email: "admin@shifter.app",
        passwordHash: hashPassword(SERVER_CONFIG.seedAdminPassword),
        avatar: "https://api.dicebear.com/9.x/bottts-neutral/svg?seed=shifter-admin",
        role: "admin",
        plan: "Pro",
        totalConversions: 0,
        storageUsedBytes: 0,
        defaultQuality: 85,
        createdAt: now,
      },
      {
        id: "usr-demo-001",
        name: "Balaji Demo",
        email: "demo@shifter.app",
        passwordHash: hashPassword(SERVER_CONFIG.seedDemoPassword),
        avatar: "https://api.dicebear.com/9.x/avataaars/svg?seed=balaji-shifter",
        role: "user",
        plan: "Free",
        totalConversions: 0,
        storageUsedBytes: 0,
        defaultQuality: 80,
        createdAt: now,
      },
    ],
    conversions: [],
    auditLogs: [
      {
        id: "log-init-001",
        actorId: "system",
        actorEmail: "system@shifter.app",
        action: "auth.register",
        details: "Initialized Shifter local database with seeded admin and demo accounts.",
        createdAt: now,
      },
    ],
    shares: [],
  };
}

function ensureDataDir() {
  if (!fs.existsSync(SERVER_CONFIG.dataDir)) {
    fs.mkdirSync(SERVER_CONFIG.dataDir, { recursive: true });
  }
}

export function readLocalDb(): LocalDbSchema {
  ensureDataDir();
  if (!fs.existsSync(SERVER_CONFIG.localDbPath)) {
    const initial = createInitialData();
    writeLocalDb(initial);
    return initial;
  }
  try {
    const raw = fs.readFileSync(SERVER_CONFIG.localDbPath, "utf-8");
    const parsed = JSON.parse(raw) as Partial<LocalDbSchema>;
    return {
      version: parsed.version || 1,
      users: Array.isArray(parsed.users) ? parsed.users : [],
      conversions: Array.isArray(parsed.conversions) ? parsed.conversions : [],
      auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : [],
      shares: Array.isArray(parsed.shares) ? parsed.shares : [],
      otps: Array.isArray(parsed.otps) ? parsed.otps : [],
    };
  } catch (err) {
    console.error("[LocalDB] Failed to parse DB file, re-initializing backup:", err);
    const initial = createInitialData();
    writeLocalDb(initial);
    return initial;
  }
}

export function writeLocalDb(data: LocalDbSchema): void {
  ensureDataDir();
  const tmpPath = path.join(SERVER_CONFIG.dataDir, `.shifter.db.${process.pid}.${Date.now()}.tmp`);
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), "utf-8");
  fs.renameSync(tmpPath, SERVER_CONFIG.localDbPath);
}

export function mutateLocalDb<T>(fn: (db: LocalDbSchema) => T): T {
  const db = readLocalDb();
  const result = fn(db);
  // Keep audit log bounded to latest 500 events
  if (db.auditLogs.length > 500) {
    db.auditLogs = db.auditLogs.slice(-500);
  }
  writeLocalDb(db);
  return result;
}
