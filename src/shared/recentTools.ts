/**
 * Lightweight client-side Recent Tools tracker (localStorage).
 * Stores up to 6 tool IDs from TOOL_CATALOG so signed-in & guest users
 * can quickly reopen tools they recently used without extra DB writes.
 */
const STORAGE_KEY = "shifter_recent_tools_v1";
const MAX_RECENT = 6;

export function getRecentToolIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string").slice(0, MAX_RECENT) : [];
  } catch {
    return [];
  }
}

export function recordRecentToolId(toolId: string): void {
  if (typeof window === "undefined" || !toolId) return;
  try {
    const prev = getRecentToolIds().filter((id) => id !== toolId);
    const next = [toolId, ...prev].slice(0, MAX_RECENT);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota / privacy mode failures
  }
}
