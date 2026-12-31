import path from "path";
import crypto from "crypto";

const parsePositiveInt = (val: string | undefined, fallback: number): number => {
  const n = Number(val);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : fallback;
};

const isProduction = process.env.NODE_ENV === "production";

function resolveSessionSecret(): string {
  const envSecret = (process.env.SESSION_SECRET || "").trim();
  if (envSecret.length >= 32) {
    return envSecret;
  }
  if (isProduction) {
    // Never ship a predictable hardcoded fallback in production.
    // Reuse a process-stable CSPRNG key if env var is omitted during local `next start`,
    // and emit a loud operational warning so deployments set SESSION_SECRET properly.
    const g = globalThis as { __shifterEphemeralSecret?: string };
    if (!g.__shifterEphemeralSecret) {
      g.__shifterEphemeralSecret = crypto.randomBytes(32).toString("hex");
      console.warn(
        "[SHIFTER SECURITY] SESSION_SECRET is missing or < 32 chars in production. Using an ephemeral random secret (sessions reset on restart). Set SESSION_SECRET in your environment."
      );
    }
    return g.__shifterEphemeralSecret;
  }
  return "shifter-local-dev-only-secret-do-not-use-in-production-32chars";
}

export const SERVER_CONFIG = {
  appName: "Shifter",
  mongoUri: (process.env.MONGODB_URI || "").trim(),
  get sessionSecret() {
    return resolveSessionSecret();
  },
  sessionCookieName: "shifter_session",
  sessionTtlDays: parsePositiveInt(process.env.SESSION_TTL_DAYS, 7),
  maxUploadSizeMb: parsePositiveInt(process.env.MAX_UPLOAD_SIZE_MB, 50),
  get maxUploadSizeBytes() {
    return this.maxUploadSizeMb * 1024 * 1024;
  },
  fileTtlHours: parsePositiveInt(process.env.FILE_TTL_HOURS, 24),
  tempDir: path.join(process.cwd(), "uploads", "temp"),
  dataDir: path.join(process.cwd(), "data"),
  localDbPath: path.join(process.cwd(), "data", "shifter.db.json"),
  isProduction,
  seedDemoPassword: process.env.DEMO_PASSWORD || "Demo@1234",
  seedAdminPassword: process.env.ADMIN_PASSWORD || "Admin@1234",
};
