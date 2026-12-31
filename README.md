# Shifter — Universal File Shifting Platform

Full-stack TypeScript file conversion, compression, and utility platform built with **Next.js 16**, **React 19**, **Tailwind CSS v4**, and a **clean 3-layer architecture** (Frontend, Backend Services, Dual-Driver Database).

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

- Out of the box, Shifter uses a persistent **Local JSON Database** (`data/shifter.db.json`) with seeded dev accounts (`demo@shifter.app` / `Demo@1234`, `admin@shifter.app` / `Admin@1234`).
- To connect **MongoDB**, copy `.env.example` to `.env.local` and set `MONGODB_URI`.
- To enable **audio/video transcoding**, install `ffmpeg` and ensure it is on `PATH`.

See [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) for the full architecture, database schema, REST API reference, and roadmap.
