import { NextResponse } from "next/server";
import { SERVER_CONFIG } from "@/server/config";
import { getActiveDb } from "@/server/db";
import { conversionRepo } from "@/server/db/repositories/conversionRepo";
import { userRepo } from "@/server/db/repositories/userRepo";
import { isFfmpegAvailable } from "@/server/services/capabilities";
import { getTempStorageStats } from "@/server/storage/tempStorage";
import type { SystemHealth } from "@/shared/types";

export async function GET() {
  try {
    const [{ driver, connected }, ffmpegAvailable, totalUsers, totalConversions] = await Promise.all([
      getActiveDb(),
      isFfmpegAvailable(),
      userRepo.count(),
      conversionRepo.count(),
    ]);
    const storage = getTempStorageStats();

    const payload: SystemHealth = {
      status: connected ? "ok" : "degraded",
      dbDriver: driver,
      dbConnected: connected,
      ffmpegAvailable,
      nodeVersion: process.version,
      uptimeSeconds: Math.round(process.uptime()),
      maxUploadSizeMb: SERVER_CONFIG.maxUploadSizeMb,
      fileTtlHours: SERVER_CONFIG.fileTtlHours,
      tempFilesCount: storage.filesCount,
      tempDiskBytes: storage.totalBytes,
      totalUsers,
      totalConversions,
      timestamp: new Date().toISOString(),
    };

    return NextResponse.json({ success: true, health: payload });
  } catch (err) {
    console.error("[API /health] Error:", err);
    return NextResponse.json({ success: false, error: "Health check failed" }, { status: 500 });
  }
}
