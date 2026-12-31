# SHIFTER — Feature Status Matrix

| Category | Feature | Status | Notes / Location |
| --- | --- | --- | --- |
| **File Management** | Drag-and-drop upload | ✅ Implemented | `FileUpload.tsx`, `QuickUploadSection.tsx`, `/batch`, `/pdf-studio`, `/inspector` |
| **File Management** | Multiple file upload & ZIP export | ✅ Implemented | `/batch` (`POST /api/convert/batch`, max 15 files) |
| **File Management** | Before/After image preview & compare slider | ✅ Implemented | `FileUpload.tsx` (ObjectURL original vs converted output) |
| **File Management** | Size & magic-byte validation | ✅ Implemented | `50 MB` limit + `src/server/storage/magicBytes.ts` |
| **File Management** | Cancel (`AbortController`) & Retry | ✅ Implemented | `FileUpload.tsx` |
| **File Management** | Automatic expired-file sweep + Admin cleanup | ✅ Implemented | `tempStorage.ts` (`sweepExpiredTempFiles` + `/api/admin/cleanup`) |
| **File Management** | Async persistent background job queue | ❌ Planned | Requires Redis / BullMQ |
| **Conversion** | 31 Native tools (`sharp`, `pdf-lib`, `pdf-parse`, `adm-zip`, `qrcode`, `jsqr`) | ✅ Implemented | Single source of truth: `src/shared/tools.ts` |
| **Conversion** | 15 Audio/Video tools | ⚠️ Needs FFmpeg | Safe `execFile` wrapper ready; FFmpeg not installed locally |
| **Conversion** | `PDF to EPUB` | ❌ Planned | Marked `partial` in `tools.ts` |
| **Advanced Studios** | PDF Power Studio (Merge, Split, Rotate, Numbers, Strip, Images→PDF) | ✅ Implemented | `/pdf-studio` + `POST /api/pdf/studio` |
| **Advanced Studios** | File Inspector (SHA-256, MD5, Magic Bytes, Palette, PDF/ZIP/Text, EXIF Strip) | ✅ Implemented | `/inspector` + `POST /api/inspect` |
| **Advanced Studios** | Developer Utilities (JSON, Base64, CSV↔JSON, JWT, SHA-256/512) | ✅ Implemented | `/dev-tools` (100% browser client-side) |
| **Sharing** | Expiring download links + QR code + download limit | ✅ Implemented | `POST /api/share`, `GET /api/share/[token]`, `/share/[token]` |
| **User System** | Register / Login / Logout / Signed Cookies | ✅ Implemented | `/api/auth/{register,login,logout,me}` |
| **User System** | Profile edit & Default compression quality | ✅ Implemented | `/profile` (`PATCH /api/auth/me`) |
| **User System** | **Change Password** | ✅ Implemented | `/profile` (`POST /api/auth/change-password`) |
| **User System** | **Favourite / Pinned Tools** | ✅ Implemented | Star toggle on `/converters`, pinned bar on `/dashboard` |
| **User System** | Conversion History, Filter, Details Modal, Re-run, Clear | ✅ Implemented | `/history` |
| **User System** | Reduced Motion preference | ✅ Implemented | `/profile` + `globals.css` |
| **User System** | Forgot Password email reset | ❌ Needs SMTP | Honest notice on `/login` |
| **Admin System** | Overview, Users table, Conversions, Analytics, Audit Logs, Storage | ✅ Implemented | `/admin` (admin-only authorization) |
| **Admin System** | Admin role toggle / disable user | ❌ Planned | Read-only user table currently |
| **System** | Health inspector & REST API docs | ✅ Implemented | `/system` + `GET /api/health` |
| **Tests** | Automated Vitest / Playwright suite | ❌ Planned | Verified via `tsc`, `eslint`, `next build`, and live smoke scripts |
