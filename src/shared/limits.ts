import { formatBytes } from "./format";
import type { UserPlan } from "./types";

const MB = 1024 * 1024;

/**
 * Per-file-type upload size limits (single source of truth for UI & API).
 * Keeps server memory light and matches free-tier infrastructure safely.
 */
export const FILE_TYPE_LIMITS_MB: Record<string, number> = {
  pdf: 10,
  doc: 10,
  docx: 10,
  txt: 5,
  html: 5,
  md: 5,
  csv: 10,
  json: 10,
  jpg: 10,
  jpeg: 10,
  png: 10,
  webp: 10,
  gif: 10,
  svg: 5,
  bmp: 10,
  zip: 25,
  tar: 25,
  "7z": 25,
  rar: 25,
  mp3: 20,
  wav: 25,
  flac: 25,
  ogg: 20,
  aac: 20,
  m4a: 20,
  mp4: 35,
  mov: 35,
  mkv: 35,
  webm: 35,
  avi: 35,
};

export const DEFAULT_FILE_LIMIT_MB = 10;

export const USER_QUOTA_MB: Record<UserPlan, number> = {
  Free: 50,
  Pro: 250,
};

export function getMaxFileSizeBytes(ext: string): { maxBytes: number; maxMb: number } {
  const key = ext.trim().toLowerCase().replace(/^\./, "");
  const maxMb = FILE_TYPE_LIMITS_MB[key] ?? DEFAULT_FILE_LIMIT_MB;
  return { maxMb, maxBytes: maxMb * MB };
}

export function getUserQuotaBytes(plan: UserPlan = "Free"): { quotaBytes: number; quotaMb: number } {
  const quotaMb = USER_QUOTA_MB[plan] ?? USER_QUOTA_MB.Free;
  return { quotaMb, quotaBytes: quotaMb * MB };
}

export function checkFileUploadLimit(
  ext: string,
  fileSizeBytes: number
): { ok: true } | { ok: false; error: string } {
  const { maxMb, maxBytes } = getMaxFileSizeBytes(ext);
  if (fileSizeBytes > maxBytes) {
    const label = ext ? ext.toUpperCase() : "This";
    return {
      ok: false,
      error: `${label} files are limited to ${maxMb} MB (uploaded ${formatBytes(fileSizeBytes)}).`,
    };
  }
  return { ok: true };
}

export function checkUserStorageQuota(
  usedBytes: number,
  incomingBytes: number,
  plan: UserPlan = "Free"
): { ok: true } | { ok: false; error: string } {
  const { quotaMb, quotaBytes } = getUserQuotaBytes(plan);
  if (usedBytes + incomingBytes > quotaBytes) {
    return {
      ok: false,
      error: `Account storage limit reached (${formatBytes(usedBytes)} / ${quotaMb} MB used on ${plan} plan). This upload (${formatBytes(incomingBytes)}) exceeds your available quota.`,
    };
  }
  return { ok: true };
}
