# Shifter — Full-Stack Architecture & Developer Guide

## 1. Purpose
**Shifter** is a Universal File Shifting Platform designed to convert, compress, watermark, inspect, and package files from one web dashboard — with zero client-side bloat, clean API boundaries, real authentication, and pluggable database persistence.

## 2. Technology Stack
| Layer | Technology |
| --- | --- |
| **Language** | TypeScript (strict mode) + JavaScript (Node.js runtime) |
| **Frontend** | Next.js 16 (App Router), React 19, Tailwind CSS v4, Framer Motion, Recharts, Lucide Icons, WebGL shader backdrop |
| **Backend** | Next.js REST API Route Handlers (`src/app/api/**`), modular services under `src/server/` |
| **File Engines** | `sharp` (images/compress/resize/watermark/BG remove), `pdf-lib` (PDF build/compress/watermark/embed), `pdf-parse` (PDF text extraction), `adm-zip` (ZIP & OpenXML `.docx` read/write), `qrcode` & `jsqr` (QR gen/scan), `ffmpeg` (optional audio/video via safe `execFile`) |
| **Auth & Security** | Node `crypto.scrypt` password hashing + timing-safe HMAC-SHA256 signed `HttpOnly` cookie sessions + path-traversal guards |
| **Database** | Repository pattern supporting **MongoDB (Mongoose)** when `MONGODB_URI` is set, OR persistent atomic **Local JSON DB** (`data/shifter.db.json`) out of the box |

## 3. Folder Structure
```text
src/
├── shared/                     # Single source of truth shared by UI & API
│   ├── types.ts                # Shared DTOs (User, Conversion, AuditLog, Health, Stats)
│   ├── tools.ts                # Complete converter catalog & format matrix
│   └── format.ts               # Bytes, duration, savings %, MIME type helpers
├── server/                     # Server-only backend layer
│   ├── config.ts               # Validated environment & limits
│   ├── auth/                   # scrypt password hashing, HMAC cookies, serializers
│   ├── db/
│   │   ├── index.ts            # Dual-driver adapter selector
│   │   ├── mongo.ts            # Cached Mongoose connector
│   │   ├── localStore.ts       # Atomic JSON file DB with seeded dev accounts
│   │   ├── models/             # User, Conversion, AuditLog schemas + indexes
│   │   └── repositories/       # userRepo, conversionRepo, auditRepo
│   ├── storage/tempStorage.ts  # Path-safe file persistence & real TTL/purge cleanup
│   └── services/
│       ├── capabilities.ts     # Runtime FFmpeg detection
│       └── conversionEngine.ts # Modular conversion pipelines
├── context/AuthContext.tsx     # Server-backed React session context
├── components/
│   ├── layout/                 # Navbar, Sidebar, AppShell
│   ├── ui/                     # AuroraBackground, EngineBadge
│   ├── converter/              # FileUpload universal runner
│   └── auth/                   # AuthForm (Login/Register + demo quick fill)
└── app/                        # Pages & REST API routes
```

## 4. Database Entities
- **Users** (`users`): `id`, `name`, `email` (unique indexed), `passwordHash`, `avatar`, `role` (`user`|`admin`), `plan`, `totalConversions`, `storageUsedBytes`, `defaultQuality`, `createdAt`, `lastLoginAt`
- **Conversions** (`conversions`): `id`, `userId` (indexed), `isGuest`, `originalName`, `originalSize`, `outputFileName`, `outputSize`, `fromFormat`, `toFormat`, `tool`, `engine`, `durationMs`, `status`, `storedFileName`, `downloadUrl`, `mimeType`, `createdAt` (indexed), `expiresAt` (indexed)
- **AuditLogs** (`audit_logs`): `id`, `actorId`, `actorEmail`, `action`, `details`, `createdAt`

## 5. REST API Endpoints
- `GET /api/health` — DB driver, FFmpeg availability, disk cache size, counts
- `GET /api/tools` — Catalog + runtime FFmpeg availability
- `POST /api/auth/register` — Create user (scrypt + session cookie)
- `POST /api/auth/login` — Sign in (timing-safe verify + session cookie)
- `POST /api/auth/logout` — Clear cookie + audit log
- `GET/PATCH /api/auth/me` — Read / update profile & default compression quality
- `POST /api/convert` — Upload & convert file (guest or signed-in)
- `POST /api/convert/batch` — Batch convert up to 15 files into one ZIP archive
- `POST /api/pdf/studio` — Merge, split, rotate, stamp page numbers, strip meta, images→PDF
- `POST /api/inspect` — SHA-256/MD5, magic-byte detection, color palette, PDF/ZIP internals, strip EXIF/PDF metadata
- `GET /api/convert/download?file=...&inline=1` — Path-safe download or preview
- `GET/DELETE /api/history` — Read / clear authenticated user's conversion history
- `DELETE /api/history/[id]` — Delete one record + its file (ownership checked)
- `GET /api/admin/stats` — Live DB aggregations, trends, logs (Admin only)
- `GET /api/admin/users` — Sanitized users list (Admin only)
- `POST /api/admin/cleanup` — Purge expired or all temp files on disk (Admin only)

## 6. Running Locally
```bash
npm install
cp .env.example .env.local   # Optional: add MONGODB_URI for MongoDB
npm run dev                  # Open http://localhost:3000
```

Seeded dev accounts (Local JSON DB mode):
- **Demo User**: `demo@shifter.app` / `Demo@1234`
- **Demo Admin**: `admin@shifter.app` / `Admin@1234`

## 7. Future Development Roadmap
1. **Install FFmpeg** (or move media jobs to a dedicated Python/Node worker container) for live MP4/MP3/WAV/GIF transcoding.
2. **Object Storage**: Swap `src/server/storage/tempStorage.ts` to S3 / Cloudflare R2 for multi-instance cloud hosting (Vercel serverless cannot persist local disk files permanently).
3. **Background Job Queue**: Add Redis + BullMQ for large batch uploads and async progress polling.
4. **Full Office / E-book Rendering**: Integrate LibreOffice headless or Calibre worker for complex PPT/XLSX/EPUB fidelity.
5. **Rate Limiting & OAuth**: Add per-IP rate limiting on `/api/convert` and real Google/GitHub OAuth callbacks.
