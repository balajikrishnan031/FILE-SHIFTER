import nodemailer from "nodemailer";

export interface SendEmailResult {
  sent: boolean;
  provider: "resend" | "smtp" | "none";
  error?: string;
}

/**
 * Sends a real verification OTP email using either:
 *  1. Resend REST API (RESEND_API_KEY + optional EMAIL_FROM)
 *  2. SMTP via nodemailer (SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, optional EMAIL_FROM)
 *     — works cleanly with Gmail App Passwords (smtp.gmail.com:465)
 *
 * Returns sent: false honestly when no email provider is configured.
 */
export async function sendOtpEmail(
  toEmail: string,
  name: string,
  otpCode: string,
  ttlMinutes: number
): Promise<SendEmailResult> {
  const fromAddress = (process.env.EMAIL_FROM || process.env.SMTP_USER || "onboarding@resend.dev").trim();
  const subject = `${otpCode} is your Shifto AI verification code`;
  const textBody = [
    `Hi ${name},`,
    "",
    `Your Shifto AI email verification code is: ${otpCode}`,
    "",
    `This code expires in ${ttlMinutes} minutes. If you did not request this, you can safely ignore this email.`,
    "",
    "— Shifto AI",
  ].join("\n");

  const htmlBody = `
    <div style="font-family:Inter,system-ui,-apple-system,sans-serif;max-width:480px;margin:0 auto;padding:28px;background:#FBF7F0;border:1px solid #E8DBC6;border-radius:16px;color:#2B2118;">
      <p style="font-size:18px;font-weight:700;margin:0 0 8px;">Shifto AI</p>
      <p style="font-size:14px;color:#6A5A49;margin:0 0 20px;">Hi ${escapeHtml(name)}, use the code below to verify your email address and create your account:</p>
      <div style="background:#FFFFFF;border:1px solid #E8DBC6;border-radius:12px;padding:18px;text-align:center;margin:0 0 20px;">
        <span style="font-family:'IBM Plex Mono',ui-monospace,monospace;font-size:32px;font-weight:700;letter-spacing:0.28em;color:#A47118;">${otpCode}</span>
      </div>
      <p style="font-size:12px;color:#756553;margin:0;">This code expires in ${ttlMinutes} minutes. Never share it with anyone.</p>
    </div>
  `;

  // Option 1: Resend REST API
  const resendKey = (process.env.RESEND_API_KEY || "").trim();
  if (resendKey) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [toEmail],
          subject,
          text: textBody,
          html: htmlBody,
        }),
      });
      if (!res.ok) {
        const body = await res.text();
        console.error("[Mailer/Resend] Failed:", res.status, body.slice(0, 200));
        return { sent: false, provider: "resend", error: "Email delivery service rejected the request." };
      }
      return { sent: true, provider: "resend" };
    } catch (err) {
      console.error("[Mailer/Resend] Error:", err);
      return { sent: false, provider: "resend", error: "Could not reach email service." };
    }
  }

  // Option 2: SMTP (e.g. Gmail App Password)
  const smtpHost = (process.env.SMTP_HOST || "").trim();
  const smtpUser = (process.env.SMTP_USER || "").trim();
  const smtpPass = (process.env.SMTP_PASS || "").trim();
  const smtpPort = Number(process.env.SMTP_PORT || 465);

  if (smtpHost && smtpUser && smtpPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: { user: smtpUser, pass: smtpPass },
      });
      await transporter.sendMail({
        from: fromAddress,
        to: toEmail,
        subject,
        text: textBody,
        html: htmlBody,
      });
      return { sent: true, provider: "smtp" };
    } catch (err) {
      console.error("[Mailer/SMTP] Error:", err);
      return { sent: false, provider: "smtp", error: "SMTP email delivery failed. Check credentials." };
    }
  }

  return { sent: false, provider: "none" };
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
