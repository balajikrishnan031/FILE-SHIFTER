import { NextResponse } from "next/server";
import { verifySameOrigin } from "@/server/auth/rateLimit";
import { toPublicUser } from "@/server/auth/serialize";
import { getAuthenticatedUser } from "@/server/auth/session";
import { auditRepo } from "@/server/db/repositories/auditRepo";
import { userRepo } from "@/server/db/repositories/userRepo";
import { TOOL_CATALOG } from "@/shared/tools";

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ success: true, user: null });
  }
  return NextResponse.json({ success: true, user });
}

export async function PATCH(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ success: false, error: "Invalid request origin." }, { status: 403 });
  }
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ success: false, error: "Authentication required." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const patch: {
      name?: string;
      avatar?: string;
      defaultQuality?: number;
      favoriteTools?: string[];
    } = {};

    if (body?.name !== undefined) {
      const name = String(body.name).trim();
      if (name.length < 2 || name.length > 60) {
        return NextResponse.json({ success: false, error: "Name must be between 2 and 60 characters." }, { status: 400 });
      }
      patch.name = name;
    }

    if (body?.avatar !== undefined) {
      const avatar = String(body.avatar).trim();
      if (avatar && !/^https:\/\//.test(avatar)) {
        return NextResponse.json({ success: false, error: "Avatar must be an HTTPS URL." }, { status: 400 });
      }
      patch.avatar = avatar;
    }

    if (body?.defaultQuality !== undefined) {
      const q = Number(body.defaultQuality);
      if (!Number.isFinite(q) || q < 10 || q > 100) {
        return NextResponse.json({ success: false, error: "Default quality must be between 10 and 100." }, { status: 400 });
      }
      patch.defaultQuality = Math.round(q);
    }

    if (Array.isArray(body?.favoriteTools)) {
      const validIds = new Set(TOOL_CATALOG.map((t) => t.id));
      patch.favoriteTools = [...new Set<string>(body.favoriteTools.filter((id: unknown): id is string => typeof id === "string" && validIds.has(id)))].slice(0, 20);
    }

    const updated = await userRepo.updateProfile(user.id, patch);
    if (!updated) {
      return NextResponse.json({ success: false, error: "User not found." }, { status: 404 });
    }

    await auditRepo.log({
      actorId: user.id,
      actorEmail: user.email,
      action: "profile.update",
      details: `Updated fields: ${Object.keys(patch).join(", ") || "none"}`,
    });

    return NextResponse.json({ success: true, user: toPublicUser(updated) });
  } catch (err) {
    console.error("[API /auth/me PATCH] Error:", err);
    return NextResponse.json({ success: false, error: "Failed to update profile." }, { status: 500 });
  }
}
