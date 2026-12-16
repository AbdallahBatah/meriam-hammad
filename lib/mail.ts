import "server-only";
import { getSettings } from "./settings";

export async function sendMail(to: string, subject: string, text: string) {
  if (!process.env.SMTP_HOST || !to) return false;
  try {
    const nodemailer = await import("nodemailer");
    const t = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    });
    await t.sendMail({ from: process.env.SMTP_FROM || process.env.SMTP_USER, to, subject, text });
    return true;
  } catch (e) {
    console.error("[mail]", e);
    return false;
  }
}

export async function notifyTeam(subject: string, text: string) {
  const s = await getSettings();
  return sendMail(s.notify_email || s.contact_email, subject, text);
}
