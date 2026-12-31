import { execFile } from "child_process";

let cachedFfmpeg: { value: boolean; checkedAt: number } | null = null;
const CACHE_TTL_MS = 60_000;

export async function isFfmpegAvailable(): Promise<boolean> {
  if (cachedFfmpeg && Date.now() - cachedFfmpeg.checkedAt < CACHE_TTL_MS) {
    return cachedFfmpeg.value;
  }

  const available = await new Promise<boolean>((resolve) => {
    execFile("ffmpeg", ["-version"], { timeout: 3000 }, (err) => {
      resolve(!err);
    });
  });

  cachedFfmpeg = { value: available, checkedAt: Date.now() };
  return available;
}
