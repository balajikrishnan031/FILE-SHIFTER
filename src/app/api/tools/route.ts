import { NextResponse } from "next/server";
import { isFfmpegAvailable } from "@/server/services/capabilities";
import { TOOL_CATALOG, TOOL_CATEGORIES } from "@/shared/tools";

export async function GET() {
  const ffmpegAvailable = await isFfmpegAvailable();
  return NextResponse.json({
    success: true,
    ffmpegAvailable,
    categories: TOOL_CATEGORIES,
    tools: TOOL_CATALOG,
  });
}
