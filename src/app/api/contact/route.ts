import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp, verifySameOrigin } from "@/server/auth/rateLimit";
import { getAuthenticatedUser } from "@/server/auth/session";
import { auditRepo } from "@/server/db/repositories/auditRepo";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ success: false, error: "Invalid request origin." }, { status: 403 });
  }
  const rl = checkRateLimit(`contact:${getClientIp(req)}`, 6, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { success: false, error: `Too many requests. Try again in ${rl.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const name = String(body?.name || "").trim();
    const email = String(body?.email || "").trim().toLowerCase();
    const subject = String(body?.subject || "General Inquiry").trim();
    const message = String(body?.message || "").trim();

    if (name.length < 2 || name.length > 80) {
      return NextResponse.json({ success: false, error: "Please provide your name (2–80 characters)." }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ success: false, error: "Please provide a valid email address." }, { status: 400 });
    }
    if (message.length < 10 || message.length > 2000) {
      return NextResponse.json({ success: false, error: "Message must be between 10 and 2,000 characters." }, { status: 400 });
    }

    const user = await getAuthenticatedUser();
    const safeSubject = subject.slice(0, 120);
    const safeSnippet = message.replace(/\s+/g, " ").slice(0, 260);

    await auditRepo.log({
      actorId: user?.id || "guest",
      actorEmail: email,
      action: "contact.inquiry",
      details: `[${safeSubject}] from ${name}: ${safeSnippet}`,
    });

    return NextResponse.json({
      success: true,
      emailSent: false,
      message:
        "Your message was recorded in the platform audit log for administrator review. Outbound email delivery is disabled on this deployment because no SMTP provider is configured.",
    });
  } catch (err) {
    console.error("[API /contact] Error:", err);
    return NextResponse.json({ success: false, error: "Could not submit your message." }, { status: 500 });
  }
}
