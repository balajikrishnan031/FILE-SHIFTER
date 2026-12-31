# SHIFTER — Complete Project Audit Report (Phase 1)

> **Audit Scope:** Full read-only forensic inspection of `E:\Shifter`  
> **Date:** 2026-12-31  
> **Code Modifications During Phase 1:** **None** (only this report file was created)  
> **Live Server Status:** `http://localhost:3000` — **ONLINE** (`driver=local-json`, `users=2`, `convs=8`, `tempFiles=5`, `ffmpeg=False`)  
> **TypeScript Check (`npx tsc --noEmit`):** **PASS** (exit code `0`)  
> **ESLint Check (`npm run lint`):** **20 problems (12 errors, 8 warnings)**

---

## ⚠️ Important Design Decision Required Before Phase 4
There is a **direct conflict** between your previous instruction and this master prompt:
- **Currently live in code:** **Light Sandal + Soft Yellow + Golden Glass** (`#FBF7F0`, `#F5ECE0`, `#C8922A`, `#E6B84C`, `#2B2118`), requested in your last styling message removing blue.
- **Mentioned in Phase 4 of this prompt:** **Sky Glass Light Blue** (`#2878F0`, `#67BCFF`, `#F4F9FF`, `#142D4E`).

**Action needed:** Please confirm whether to **keep Golden Sandal Glass** or **switch back to Sky Glass Light Blue** before Phase 4 begins.

---

## 1. Inventory Summary

### 1.1 Existing Pages (15 routes under `src/app/`)
`/` · `/login` · `/converters` · `/converter/run` · `/converter/[type]` (6 hubs: `document`, `image`, `audio`, `video`, `archive`, `utility`) · `/batch` · `/pdf-studio` · `/inspector` · `/dev-tools` · `/dashboard` · `/history` · `/profile` · `/admin` · `/share/[token]` · `/system` (plus `not-found.tsx` & `error.tsx`)

### 1.2 Existing API Endpoints (18 routes under `src/app/api/`)
- **System:** `GET /api/health`, `GET /api/tools`
- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET|PATCH /api/auth/me`
- **Conversion & Studios:** `POST /api/convert`, `POST /api/convert/batch`, `GET /api/convert/download`, `POST /api/pdf/studio`, `POST /api/inspect`
- **Sharing:** `POST /api/share`, `GET /api/share/[token]`
- **History:** `GET|DELETE /api/history`, `DELETE /api/history/[id]`
- **Admin:** `GET /api/admin/stats`, `GET /api/admin/users`, `POST /api/admin/cleanup`

### 1.3 Single Source of Truth Tools Catalog (`src/shared/tools.ts`)
- **47 cataloged tools:** **31 Native Ready**, **15 FFmpeg Required**, **1 Planned/Partial** (`PDF to EPUB`).

### 1.4 Database Models & Repositories (`src/server/db/`)
- Dual-driver adapter (`index.ts`): **MongoDB (`mongoose`)** when `MONGODB_URI` is set, otherwise atomic **Local JSON DB** (`data/shifter.db.json`).
- Entities: `User`, `Conversion`, `AuditLog`, `ShareLink`.
- Repositories: `userRepo.ts`, `conversionRepo.ts`, `auditRepo.ts`, `shareRepo.ts`.

### 1.5 Environment Variables (`.env.example`)
`MONGODB_URI`, `SESSION_SECRET`, `SESSION_TTL_DAYS`, `MAX_UPLOAD_SIZE_MB`, `FILE_TTL_HOURS`, `DEMO_PASSWORD`, `ADMIN_PASSWORD` (+ optional `COOKIE_SECURE` read in `session.ts`).  
**Note:** `.env.local` does **not** exist locally (`local-json` mode active).

### 1.6 External Dependencies (`package.json`)
`next@16.2.7`, `react@19.2.4`, `typescript@5`, `tailwindcss@4`, `framer-motion@12.40.0`, `gsap@3.15.1`, `three@0.188.0`, `@types/three@0.188.0`, `recharts@3.8.1`, `lucide-react@1.17.0`, `sharp@0.34.5`, `pdf-lib@1.17.1`, `pdf-parse@2.4.5`, `adm-zip@0.5.17`, `archiver@8.0.0`, `qrcode@1.5.4`, `jsqr@1.4.0`, `mongoose@9.6.3`.  
*(Note: `archiver` appears unused in `src/` after `adm-zip` unified ZIP generation — candidate for cleanup.)*

---

## 2. Detailed Categorized Findings

### A. Working Correctly
| File Path | Summary |
| --- | --- |
| `src/shared/tools.ts` | Single source of truth for all 47 tools, categories, and format maps; zero duplication. |
| `src/server/auth/password.ts` | Uses Node `crypto.scrypt` with random 16-byte salt and `timingSafeEqual`. |
| `src/server/auth/session.ts` | Signed HMAC-SHA256 `HttpOnly`, `SameSite=Lax` cookie sessions with auto HTTPS detection. |
| `src/server/storage/tempStorage.ts` | Strict basename & resolved-path traversal protection (`startsWith(tempRoot + path.sep)`), disk stats, and real cleanup. |
| `src/server/services/conversionEngine.ts` | Real native conversions (`sharp`, `pdf-lib`, `pdf-parse`, valid OpenXML `.docx` via `adm-zip`, corner-sampled BG removal, QR gen/scan, safe `execFile` FFmpeg wrapper). |
| `src/app/api/convert/batch/route.ts` | Real multi-file conversion (up to 15 files) → ZIP output with DB logging & usage increment. |
| `src/app/api/pdf/studio/route.ts` | Real PDF merge, split (or per-page ZIP), rotate/page-numbers/strip metadata, images→PDF + user usage increment. |
| `src/app/api/inspect/route.ts` | Real SHA-256/MD5, magic bytes, hex header, dominant color palette, PDF/ZIP/text stats, EXIF/PDF metadata stripping. |
| `src/app/api/share/route.ts` & `[token]/route.ts` | Real expiring share links with download caps, QR code generation, and public `/share/[token]` page. |
| `src/components/ui/CommandPalette.tsx` | Working global `Ctrl+K` / `⌘K` search across tools, studios, and pages. |

---

### B. Security Risks
| Priority | File Path | Problem | Why It Matters | Recommended Solution |
| --- | --- | --- | --- | --- |
| **Critical** | `src/server/config.ts` | Hardcoded fallback `SESSION_SECRET` (`"shifter-local-dev-secret-..."`) used even when `NODE_ENV=production`. | Anyone knowing the public repo fallback could forge admin session cookies if `SESSION_SECRET` is omitted in production. | Fail loudly in production when `SESSION_SECRET` is missing/short (or generate ephemeral secret with loud warning), and require 32+ chars in deployment guide. |
| **High** | `next.config.ts` | No HTTP security headers configured (`X-Frame-Options`, `Referrer-Policy`, `X-Content-Type-Options`, `Permissions-Policy`, `CSP`). | Leaves the app without baseline clickjacking, MIME-sniffing, and framing protections. | Add `headers()` configuration inside `next.config.ts`. |
| **High** | `src/app/api/convert/route.ts`, `batch/route.ts`, `pdf/studio/route.ts`, `inspect/route.ts`, `share/route.ts` | Rate limiting (`rateLimit.ts`) is **only** applied to `/api/auth/login` and `/api/auth/register`. | Heavy CPU/disk routes (`/api/convert`, `/api/convert/batch`, `/api/pdf/studio`, `/api/share`) can be spammed easily for DoS or disk exhaustion. | Apply `checkRateLimit` to upload, conversion, inspector, and share endpoints. |
| **High** | `src/app/api/convert/route.ts` | Relies on filename extension (`.pdf`, `.png`) without pre-checking magic-byte file signature before passing to conversion engines. | Renamed/malformed uploads can trigger confusing parser errors or unexpected handling. | Add magic-byte sanity validator in `src/server/storage/` or `conversionEngine.ts`. |
| **Medium** | `src/app/api/share/route.ts` | `POST /api/share` accepts any `storedFileName` without checking file ownership (if created by another signed-in user). | A user guessing a `storedFileName` could create a share link for someone else's temp file. | Look up matching `conversionRecord` and verify ownership (when not guest/admin). |
| **Medium** | `src/app/api/convert/download/route.ts` | Downloads check path traversal, but do not check ownership or expiry timestamp from DB. | Expired files remain downloadable until manual admin cleanup runs. | Check `expiresAt` or run automatic periodic expired-file sweep inside `saveTempFile` / `/api/admin/cleanup`. |
| **Medium** | `src/server/auth/rateLimit.ts` | In-memory `Map` rate limiter resets on restart and doesn't share state across serverless instances; unbounded keys. | Effective on single Node server, not distributed cloud. Add key pruning to prevent slow memory growth. | Prune expired buckets periodically; document Redis/Upstash for multi-instance production. |
| **Low** | State-changing API routes | No explicit `Origin` / CSRF header verification (relies solely on `SameSite=Lax` cookie). | `SameSite=Lax` handles most modern browsers, though checking `Origin` vs `Host` on mutating routes strengthens defense-in-depth. | Add lightweight `verifySameOrigin(req)` helper on mutating auth/admin/history APIs. |

---

### C. Broken / ESLint Errors (`npm run lint`)
`tsc --noEmit` passes (`0` errors), **but ESLint reports 12 errors & 8 warnings:**

| Priority | File Path | Error / Warning | Recommended Solution |
| --- | --- | --- | --- |
| **High** | `src/app/admin/page.tsx:58` | `react-hooks/set-state-in-effect` (calling `loadData()` inside `useEffect`) | Move async fetch cleanly into an `async` effect callback with cancelled flag. |
| **High** | `src/app/dashboard/page.tsx:33` | `react-hooks/set-state-in-effect` (`fetchRecent()` inside `useEffect`) | Same clean async effect pattern. |
| **High** | `src/app/history/page.tsx:40` | `react-hooks/set-state-in-effect` (`loadHistory()` inside `useEffect`) | Same clean async effect pattern. |
| **High** | `src/app/profile/page.tsx:23,30` | `react-hooks/set-state-in-effect` (sync `setReducedMotion` + `setName`) | Lazy-initialize state or sync via effect callback/subscription. |
| **High** | `src/app/system/page.tsx:45` | `react-hooks/set-state-in-effect` (`fetchHealth()` inside `useEffect`) | Perform fetch directly inside effect body without sync `setLoading(true)`. |
| **High** | `src/components/converter/FileUpload.tsx:98,102` | `react-hooks/set-state-in-effect` (prop/user sync in effects) | Derive state or update via event handlers / key remounting. |
| **High** | `src/components/three/HeroScene3D.tsx:87` | `react-hooks/set-state-in-effect` (`setWebglOk(false)` synchronously on reduced motion) | Check reduced motion in lazy initializer / async microtask. |
| **High** | `src/components/ui/CommandPalette.tsx:87,94` | `react-hooks/set-state-in-effect` (resetting `query`/`activeIdx` in effects) | Reset inside `onClose`/open handler and `onChange` handler instead of effects. |
| **High** | `src/context/AuthContext.tsx:36` | `react-hooks/set-state-in-effect` (`refreshUser()` inside `useEffect`) | Perform async fetch directly inside `useEffect` with cancelled guard. |
| **Low** | `converter/[type]/page.tsx`, `history/page.tsx`, `profile/page.tsx`, `FileUpload.tsx`, `Navbar.tsx` | 8 `@next/next/no-img-element` warnings | Dynamic data/blob/external avatars justify `<img>`, or configure `unoptimized` `next/image` where suitable. |

---

### D. Partially Implemented / Missing Features (Phase 2 Matrix)
| Category | Feature | Actual Status | Notes |
| --- | --- | --- | --- |
| **File Mgmt** | Multiple upload / Drag-drop / ZIP download / Preview | ✅ Implemented | Via `/batch`, `/pdf-studio`, `FileUpload` (with Before/After compare slider). |
| **File Mgmt** | **Conversion cancellation (AbortController)** | ❌ Not implemented | In-flight requests cannot be cancelled from UI. |
| **File Mgmt** | **Retry failed conversions** | ❌ Not implemented | Users must click Convert again manually. |
| **File Mgmt** | **Automated background TTL cleanup** | ⚠️ Partial | Manual admin cleanup works; no automatic periodic sweep runs on server startup/uploads. |
| **File Mgmt** | **Persistent conversion queue / job polling** | ❌ Not implemented | Synchronous request/response only (no Redis/BullMQ worker). |
| **Conversion** | 31 Native tools (`sharp`, `pdf-lib`, `pdf-parse`, `adm-zip`, `qrcode`, `jsqr`) | ✅ Implemented | Real backend execution verified. |
| **Conversion** | 15 Audio/Video tools (`FFmpeg`) | ⚠️ Partial | Safe `execFile` wrapper exists, but `ffmpeg` is not installed on host. |
| **Conversion** | `PDF to EPUB` | ❌ Planned | Marked `partial` in `tools.ts`. |
| **User System** | Register / Login / Logout / Profile / History / Reduced Motion | ✅ Implemented | Scrypt + HMAC sessions + DB persistence. |
| **User System** | **Change Password API** (`POST /api/auth/change-password`) | ❌ Not implemented | Only honest notice shown on `/profile`. |
| **User System** | **Favourite / Pinned Tools** | ❌ Not implemented | Not persisted per user yet. |
| **User System** | **Forgot Password / Email Reset** | ❌ Not implemented | Needs SMTP provider (e.g. Resend). |
| **Admin System** | Overview, Users, Conversions, Analytics, Audit Logs, Storage Cleanup, Health | ✅ Implemented | Real DB data, custom confirm modal, tabbed UI. |
| **Admin System** | **Admin user role toggle / disable account** | ❌ Not implemented | Read-only users table right now. |
| **Testing** | **Automated test suite (Vitest / Playwright)** | ❌ Not implemented | Only manual smoke scripts were run; no `npm test` script exists. |

---

### E. Performance Issues (Intel i3 / 8GB RAM Target)
| Priority | File Path | Issue | Recommended Solution |
| --- | --- | --- | --- |
| **Medium** | `src/app/batch/page.tsx` & `src/app/api/convert/batch/route.ts` | Batch processes files sequentially in memory as buffers (`maxUploadSizeBytes * 2` = 100 MB peak). | Acceptable for small/medium files; cap per-file size or stream carefully when scaling. |
| **Medium** | `src/components/three/HeroScene3D.tsx` | Three.js bundle loads lazily on `/` (`ssr: false`), pauses offscreen & caps DPR at 1.5 — good! Still allocates 4 canvas textures. | Keep strictly on `/` only; already respects `prefers-reduced-motion`. |
| **Low** | `package.json` | Unused `archiver` + `@types/archiver` dependencies inflate `node_modules`. | Remove if not planned for streaming ZIPs. |

---

### F. Production Deployment Requirements
1. **Strong `SESSION_SECRET`** (32+ random chars) + rotated `ADMIN_PASSWORD` / `DEMO_PASSWORD`.
2. **Real MongoDB Atlas** (`MONGODB_URI` in `.env.local` / Vercel env) — local JSON file DB is **not** durable on serverless platforms.
3. **Cloud Object Storage (S3 / Cloudflare R2 / Supabase Storage)** replacing local `uploads/temp/` for multi-instance persistence.
4. **FFmpeg Worker Container** (Docker/VPS/Render/Railway) to activate the 15 audio/video tools.
5. **Redis / Upstash** for distributed rate limiting & async conversion job queue.
6. **Database backup strategy** (MongoDB Atlas automated snapshots) + structured logging / Sentry error monitoring.
7. **Root folder cleanup** (optional, requires your confirmation): old reference files `stitch_extracted/`, `stitch_shifter_universal_file_platform.zip`, `download (5).jpg`, `download (6).jpg`, `screen.png`, `🌙.jpg`, `Shifting symbol 🤍.jpg`, and empty `shifter/` folder sit in `E:\Shifter\`.

---

## 3. Recommended Phase Execution Order
1. **Phase 3 (Immediate — Security, Lint & Reliability):**
   - Fix `SESSION_SECRET` production guard in `config.ts`.
   - Add HTTP security headers in `next.config.ts`.
   - Apply rate limiting + key pruning to `/api/convert`, `/api/convert/batch`, `/api/pdf/studio`, `/api/inspect`, `/api/share`.
   - Add magic-byte validation helper + share ownership check + automatic expired-file sweep.
   - Fix all **12 ESLint `react-hooks/set-state-in-effect` errors** so `npm run lint` exits **0 errors**!
2. **Missing High-Value Features:**
   - Real **Change Password API** (`/api/auth/change-password`) + UI in `/profile`.
   - Real **Favourite / Pinned Tools** (persisted per user in DB + shown on `/dashboard` and `/converters`).
   - **AbortController Cancel + Retry** button inside `FileUpload.tsx` and `BatchConverterPage`.
3. **Theme Confirmation (Before Phase 4):**
   - Confirm: **Keep Golden Sandal Glass** (current live theme) OR **switch back to Sky Glass Light Blue** (`#2878F0`).
4. **Documentation Set:**
   - Generate/update `SHIFTER_DEVELOPMENT_ROADMAP.md`, `SHIFTER_FEATURE_STATUS.md`, `SHIFTER_SECURITY_REPORT.md`, and `SHIFTER_DEPLOYMENT_GUIDE.md` aligned with actual code.
5. **QA & Final Verification:**
   - `npx tsc --noEmit`, `npm run lint`, `npm run build`, automated API/security smoke tests, and live browser check.

---

**Approve to begin Phase 3 (Security Hardening + Fixing All 12 ESLint Errors + Change Password / Favourites / Cancel & Retry)?** Also please let me know whether to **keep the current Golden Sandal Glass theme** or **switch to Sky Glass Light Blue**.
