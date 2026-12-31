import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { resolveTempFilePath } from "@/server/storage/tempStorage";
import { getExtension, getMimeType } from "@/shared/format";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const rawFileName = searchParams.get("file");
    const inline = searchParams.get("inline") === "1";

    if (!rawFileName) {
      return NextResponse.json({ success: false, error: "Missing 'file' query parameter." }, { status: 400 });
    }

    const fullPath = resolveTempFilePath(rawFileName);
    if (!fullPath) {
      return NextResponse.json({ success: false, error: "File not found or expired." }, { status: 404 });
    }

    const buffer = fs.readFileSync(fullPath);
    const ext = getExtension(fullPath);
    const mimeType = getMimeType(ext);
    const cleanName = path.basename(fullPath).replace(/^\d+_[a-f0-9]+_/, "");

    const headers = new Headers();
    headers.set("Content-Type", mimeType);
    headers.set("Content-Length", String(buffer.length));
    headers.set("Content-Disposition", `${inline ? "inline" : "attachment"}; filename="${cleanName}"`);
    headers.set("X-Content-Type-Options", "nosniff");
    headers.set("Cache-Control", "private, max-age=3600");

    return new Response(buffer, { status: 200, headers });
  } catch (err) {
    console.error("[API /convert/download] Error:", err);
    return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 });
  }
}
