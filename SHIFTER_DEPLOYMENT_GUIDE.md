# SHIFTER — Deployment Guide

## 1. Local Development
```bash
npm install
cp .env.example .env.local
npm run dev
```
Open `http://localhost:3000`.
- Default local DB: `data/shifter.db.json` (gitignored, auto-seeded on first run).
- Default dev accounts: `demo@shifter.app` / `Demo@1234`, `admin@shifter.app` / `Admin@1234`.

## 2. Environment Variables
| Variable | Required in Prod? | Purpose |
| --- | --- | --- |
| `SESSION_SECRET` | **YES (32+ chars)** | Signs `HttpOnly` session cookies (`openssl rand -hex 32`) |
| `MONGODB_URI` | **YES for serverless** | Switches DB adapter from Local JSON to MongoDB Atlas |
| `COOKIE_SECURE` | Optional | Force `true` behind custom TLS proxy (auto-detected otherwise) |
| `MAX_UPLOAD_SIZE_MB` | Optional (`50`) | Per-file upload cap in MB |
| `FILE_TTL_HOURS` | Optional (`24`) | Retention window before temporary files are eligible for cleanup |
| `DEMO_PASSWORD` | Recommended | Change default local demo password |
| `ADMIN_PASSWORD` | Recommended | Change default local admin password |

## 3. Infrastructure Requirements for Full Feature Set
- **Database:** MongoDB Atlas M0+ cluster (local JSON files are ephemeral on Vercel / serverless hosts).
- **File Storage:** For multi-instance hosting, adapt `src/server/storage/tempStorage.ts` to Cloudflare R2 / AWS S3 with lifecycle auto-expiration.
- **Audio / Video Tools (15 tools):** Deploy on a host with `ffmpeg` installed (Docker container / Railway / Render / VPS) so `capabilities.ts` detects `ffmpegAvailable: true`.
- **Rate Limiting:** Back `src/server/auth/rateLimit.ts` with Upstash Redis if scaling horizontally.

## 4. Production Build & Start (Single Node Server / VPS)
```bash
npm ci
npm run lint
npx tsc --noEmit
npm run build
npm run start -- -p 3000
```

## 5. Pre-Launch Checklist
- [ ] `SESSION_SECRET` set to a unique 32+ char random string.
- [ ] `MONGODB_URI` connected and verified on `/api/health` (`dbDriver: "mongodb"`).
- [ ] Automated backups enabled on MongoDB Atlas.
- [ ] HTTPS active (reverse proxy sets `x-forwarded-proto: https`).
- [ ] Periodic cron hits `POST /api/admin/cleanup` with `mode: "expired"` (or object-storage lifecycle rules configured).
- [ ] Optional: clean up unused root reference zip/images before committing to production repo.
