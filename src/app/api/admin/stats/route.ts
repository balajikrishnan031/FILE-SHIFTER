import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/server/auth/session";
import { getActiveDb } from "@/server/db";
import { auditRepo } from "@/server/db/repositories/auditRepo";
import { conversionRepo } from "@/server/db/repositories/conversionRepo";
import { userRepo } from "@/server/db/repositories/userRepo";
import { isFfmpegAvailable } from "@/server/services/capabilities";
import { getTempStorageStats } from "@/server/storage/tempStorage";
import { getCategoryForFormat } from "@/shared/tools";
import type { AdminStats } from "@/shared/types";

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ success: false, error: "Authentication required." }, { status: 401 });
  }
  if (user.role !== "admin") {
    return NextResponse.json({ success: false, error: "Admin access required." }, { status: 403 });
  }

  try {
    const [{ driver }, ffmpegAvailable, allUsers, allConversions, recentLogs] = await Promise.all([
      getActiveDb(),
      isFfmpegAvailable(),
      userRepo.listAll(),
      conversionRepo.listAll(500),
      auditRepo.listRecent(25),
    ]);
    const storage = getTempStorageStats();

    let totalBytesProcessed = 0;
    let totalBytesSaved = 0;
    let totalDuration = 0;
    let guestConversions = 0;
    let completedConversions = 0;
    let failedConversions = 0;

    const formatMap = new Map<string, number>();
    const categoryMap = new Map<string, number>();
    const dayMap = new Map<string, number>();

    // Initialize last 7 days buckets
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const label = d.toLocaleDateString("en-US", { month: "short", day: "2-digit" });
      dayMap.set(label, 0);
    }

    for (const c of allConversions) {
      if (c.isGuest) guestConversions += 1;
      if (c.status === "completed") completedConversions += 1;
      if (c.status === "failed") failedConversions += 1;
      totalBytesProcessed += c.originalSize || 0;
      if (c.originalSize > c.outputSize) {
        totalBytesSaved += c.originalSize - c.outputSize;
      }
      totalDuration += c.durationMs || 0;

      const pair = `${c.fromFormat.toUpperCase()} → ${c.toFormat.toUpperCase()}`;
      formatMap.set(pair, (formatMap.get(pair) || 0) + 1);

      const cat = getCategoryForFormat(c.fromFormat);
      const catLabel = cat.charAt(0).toUpperCase() + cat.slice(1);
      categoryMap.set(catLabel, (categoryMap.get(catLabel) || 0) + 1);

      const dayLabel = new Date(c.createdAt).toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
      });
      if (dayMap.has(dayLabel)) {
        dayMap.set(dayLabel, (dayMap.get(dayLabel) || 0) + 1);
      }
    }

    const formatStats = [...formatMap.entries()]
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);

    const categoryStats = [...categoryMap.entries()]
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    const dailyTrends = [...dayMap.entries()].map(([date, conversions]) => ({
      date,
      conversions,
    }));

    const stats: AdminStats = {
      totalConversions: allConversions.length,
      guestConversions,
      completedConversions,
      failedConversions,
      totalUsers: allUsers.length,
      adminUsers: allUsers.filter((u) => u.role === "admin").length,
      totalBytesProcessed,
      totalBytesSaved,
      avgDurationMs: allConversions.length > 0 ? Math.round(totalDuration / allConversions.length) : 0,
      tempFilesCount: storage.filesCount,
      tempDiskBytes: storage.totalBytes,
      dbDriver: driver,
      ffmpegAvailable,
      formatStats,
      categoryStats,
      dailyTrends,
      recentConversions: allConversions.slice(0, 8),
      recentLogs,
    };

    return NextResponse.json({ success: true, stats });
  } catch (err) {
    console.error("[API /admin/stats] Error:", err);
    return NextResponse.json({ success: false, error: "Failed to compute stats." }, { status: 500 });
  }
}
