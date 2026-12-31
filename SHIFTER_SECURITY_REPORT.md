# SHIFTER — Security Report

## Controls Implemented & Verified

| Control | Implementation | File |
| --- | --- | --- |
| **Password Hashing** | Node `crypto.scrypt` with 16-byte random salt & `crypto.timingSafeEqual` verification | `src/server/auth/password.ts` |
| **Session Cookies** | HMAC-SHA256 signed payload, `HttpOnly`, `SameSite=Lax`, auto `Secure` on HTTPS (`x-forwarded-proto` / `COOKIE_SECURE`) | `src/server/auth/session.ts` |
| **Production Secret Safety** | No predictable hardcoded fallback in production; uses CSPRNG ephemeral key with loud warning if `SESSION_SECRET` is missing | `src/server/config.ts` |
| **Same-Origin CSRF Guard** | `verifySameOrigin(req)` enforced on mutating auth, conversion, studio, inspect, and share endpoints | `src/server/auth/rateLimit.ts` |
| **Rate Limiting** | Sliding window IP rate limits with automatic expired bucket pruning on `/api/auth/{login,register,change-password}`, `/api/convert`, `/api/convert/batch`, `/api/pdf/studio`, `/api/inspect`, `/api/share` | `src/server/auth/rateLimit.ts` |
| **HTTP Security Headers** | `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy`, `poweredByHeader: false` | `next.config.ts` |
| **Magic-Byte Validation** | Blocks disguised PE/ELF executables and mismatched PDF/PNG/JPEG/GIF/ZIP/DOCX headers before processing | `src/server/storage/magicBytes.ts` |
| **Path-Traversal Guard** | Strict `path.basename` + resolved `startsWith(tempRoot + path.sep)` check | `src/server/storage/tempStorage.ts` |
| **Safe Subprocess Execution** | Uses `execFile("ffmpeg", args)` array (no shell interpolation / command injection) | `src/server/services/conversionEngine.ts` |
| **Share Ownership Check** | Prevents users from creating share links for another registered user's converted file | `src/app/api/share/route.ts` |
| **Admin RBAC** | Server-side `user.role === "admin"` check on `/api/admin/{stats,users,cleanup}` | `src/app/api/admin/*` |
| **Dev Quick-Fill Gating** | Seeded demo/admin autofill buttons hidden when `NODE_ENV === "production"` | `src/components/auth/AuthForm.tsx` |
| **Audit Logging** | Logs registrations, logins, logouts, profile updates, password changes, conversions, shares, deletions, and cleanups | `src/server/db/repositories/auditRepo.ts` |

## Remaining Production Considerations
1. **Set a strong `SESSION_SECRET`** (32+ random characters) in your production host environment.
2. **Rotate default passwords** (`DEMO_PASSWORD`, `ADMIN_PASSWORD`) or disable seeded accounts before public launch.
3. **Distributed Rate Limiting:** Replace in-memory `rateLimit.ts` with Redis / Upstash when deploying multiple server instances.
4. **Content-Security-Policy (CSP):** Add a tuned CSP header once final CDN/font/image origins are locked for production.
5. **Malware Scanning:** For high-trust public uploads, scan buffers via ClamAV or a cloud scanning hook.
