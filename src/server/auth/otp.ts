import crypto from "crypto";
import { SERVER_CONFIG } from "@/server/config";

export const OTP_TTL_MINUTES = 10;
export const OTP_MAX_ATTEMPTS = 5;
const VERIFY_TOKEN_TTL_MS = 15 * 60 * 1000;

export function generateOtpCode(): string {
  return String(crypto.randomInt(100000, 1000000));
}

export function hashOtp(email: string, code: string): string {
  const normalized = email.trim().toLowerCase();
  return crypto
    .createHmac("sha256", SERVER_CONFIG.sessionSecret)
    .update(`${normalized}:${code.trim()}`)
    .digest("hex");
}

export function verifyOtpHash(email: string, code: string, storedHash: string): boolean {
  const candidate = Buffer.from(hashOtp(email, code), "hex");
  const expected = Buffer.from(storedHash, "hex");
  if (candidate.length !== expected.length) return false;
  return crypto.timingSafeEqual(candidate, expected);
}

interface VerifiedPayload {
  email: string;
  name: string;
  exp: number;
  purpose: "otp-signup";
}

export function signVerificationToken(email: string, name: string): string {
  const payload: VerifiedPayload = {
    email: email.trim().toLowerCase(),
    name: name.trim(),
    exp: Date.now() + VERIFY_TOKEN_TTL_MS,
    purpose: "otp-signup",
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", SERVER_CONFIG.sessionSecret)
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function readVerificationToken(token: string): { email: string; name: string } | null {
  try {
    const [encoded, sig] = token.split(".");
    if (!encoded || !sig) return null;
    const expectedSig = crypto
      .createHmac("sha256", SERVER_CONFIG.sessionSecret)
      .update(encoded)
      .digest("base64url");
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as VerifiedPayload;
    if (payload.purpose !== "otp-signup" || !payload.email || !payload.name) return null;
    if (!payload.exp || Date.now() > payload.exp) return null;
    return { email: payload.email.trim().toLowerCase(), name: payload.name.trim() };
  } catch {
    return null;
  }
}
