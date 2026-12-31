# SHIFTER — Development Roadmap

> **Active Visual Direction:** Golden Sandal Glass (Light Theme — confirmed by owner).  
> **Runtime Stack:** Next.js 16 · React 19 · TypeScript · Tailwind CSS v4 · Node.js (no Python).

## Completed Milestones
- **Core Full-Stack Restructure:** Separated `src/shared/`, `src/server/`, `src/context/`, `src/components/`, and `src/app/`.
- **Dual-Driver Database:** MongoDB (`mongoose`) via `MONGODB_URI`, or persistent atomic Local JSON DB (`data/shifter.db.json`).
- **Authentication & Security Hardening:**
  - `crypto.scrypt` password hashing + timing-safe HMAC-SHA256 `HttpOnly` cookie sessions.
  - Ephemeral CSPRNG fallback + loud warning when `SESSION_SECRET` is missing in production.
  - Security headers in `next.config.ts`.
  - In-memory rate limiting with periodic key pruning across Auth, Convert, Batch, PDF Studio, Inspect, and Share routes.
  - Same-Origin CSRF guard (`verifySameOrigin`), magic-byte header validation, share ownership checks, and automatic expired-file sweep.
- **4 Advanced Studios:** PDF Power Studio, Batch Converter (15 files → ZIP), File Inspector & Privacy Stripper, and Client-Side Dev Utilities.
- **User Features:** Expiring Shareable Download Links + QR codes, Live Before/After Image Compare Slider, Change Password API, Favourite/Pinned Tools, Cancel (`AbortController`) & Retry UX, Global `⌘K` Command Palette.
- **Lint & Type Safety:** TypeScript strict mode (`0` errors) and all 12 React 19 ESLint `set-state-in-effect` errors resolved.

## Next Recommended Phases
1. **External Infrastructure Integration:**
   - Provision MongoDB Atlas (`MONGODB_URI`).
   - Replace local `uploads/temp/` with Cloudflare R2 / AWS S3 signed URLs for serverless scaling.
   - Provision a Node/Docker FFmpeg worker to activate the 15 audio/video tools.
2. **Distributed Rate Limiting & Background Queue:**
   - Upstash Redis + BullMQ for multi-instance rate limits and large async batch jobs.
3. **Additional Product Capabilities:**
   - Admin user role toggle / account suspension API.
   - Self-service Forgot Password email flow (requires Resend / SMTP).
   - Multi-device session revocation table.
   - OCR (`tesseract.js`) and `PDF → EPUB` (Calibre/worker).
4. **Automated QA Suite:**
   - Add Vitest unit tests for `conversionEngine`, `magicBytes`, `password`, and `session`.
   - Add Playwright E2E tests for auth, conversion, batch, PDF studio, and share links.
