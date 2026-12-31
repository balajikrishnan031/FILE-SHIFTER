import fs from "fs";
import path from "path";
import crypto from "crypto";
import { SERVER_CONFIG } from "@/server/config";
import { sanitizeBaseName } from "@/shared/format";

let lastSweep = 0;

export function ensureTempDir(): void {
  if (!fs.existsSync(SERVER_CONFIG.tempDir)) {
    fs.mkdirSync(SERVER_CONFIG.tempDir, { recursive: true });
  }
}

/**
 * Lightweight opportunistic sweep of expired files (runs at most once every 30 min).
 */
export function sweepExpiredTempFiles(): void {
  const now = Date.now();
  if (now - lastSweep < 30 * 60 * 1000) return;
  lastSweep = now;
  try {
    cleanupTempFiles("expired");
  } catch {
    // non-fatal
  }
}

export function saveTempFile(buffer: Buffer, downloadFileName: string): {
  storedFileName: string;
  fullPath: string;
} {
  ensureTempDir();
  sweepExpiredTempFiles();
  const ext = path.extname(downloadFileName).replace(/[^a-zA-Z0-9.]/g, "") || ".bin";
  const safeBase = sanitizeBaseName(downloadFileName);
  const uniquePrefix = `${Date.now()}_${crypto.randomBytes(4).toString("hex")}`;
  const storedFileName = `${uniquePrefix}_${safeBase}${ext}`;
  const fullPath = path.join(SERVER_CONFIG.tempDir, storedFileName);
  fs.writeFileSync(fullPath, buffer);
  return { storedFileName, fullPath };
}

export function resolveTempFilePath(rawFileName: string): string | null {
  ensureTempDir();
  const base = path.basename(rawFileName);
  if (!base || base !== rawFileName || base.includes("..")) {
    return null;
  }
  const fullPath = path.resolve(SERVER_CONFIG.tempDir, base);
  const tempRoot = path.resolve(SERVER_CONFIG.tempDir);
  if (!fullPath.startsWith(tempRoot + path.sep)) {
    return null;
  }
  return fs.existsSync(fullPath) ? fullPath : null;
}

export function deleteTempFile(rawFileName: string): boolean {
  const fullPath = resolveTempFilePath(rawFileName);
  if (!fullPath) return false;
  try {
    fs.unlinkSync(fullPath);
    return true;
  } catch {
    return false;
  }
}

export function getTempStorageStats(): { filesCount: number; totalBytes: number } {
  ensureTempDir();
  let filesCount = 0;
  let totalBytes = 0;
  for (const name of fs.readdirSync(SERVER_CONFIG.tempDir)) {
    try {
      const stat = fs.statSync(path.join(SERVER_CONFIG.tempDir, name));
      if (stat.isFile()) {
        filesCount += 1;
        totalBytes += stat.size;
      }
    } catch {
      // ignore transient files
    }
  }
  return { filesCount, totalBytes };
}

export function cleanupTempFiles(mode: "expired" | "all" = "expired"): {
  removedCount: number;
  freedBytes: number;
} {
  ensureTempDir();
  const now = Date.now();
  const ttlMs = SERVER_CONFIG.fileTtlHours * 60 * 60 * 1000;
  let removedCount = 0;
  let freedBytes = 0;

  for (const name of fs.readdirSync(SERVER_CONFIG.tempDir)) {
    const fullPath = path.join(SERVER_CONFIG.tempDir, name);
    try {
      const stat = fs.statSync(fullPath);
      if (!stat.isFile()) continue;
      const shouldRemove = mode === "all" || now - stat.mtimeMs > ttlMs;
      if (shouldRemove) {
        fs.unlinkSync(fullPath);
        removedCount += 1;
        freedBytes += stat.size;
      }
    } catch {
      // ignore transient errors
    }
  }

  return { removedCount, freedBytes };
}
