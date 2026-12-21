import "server-only";
import { q, one } from "./db";
import { getProgram, unitPrice } from "./data";
import { notifyTeam, sendMail } from "./mail";
import { getSettings } from "./settings";
import type { Lang } from "./i18n";

const clip = (v: unknown, n = 500) => String(v ?? "").trim().slice(0, n);
const int = (v: unknown) => { const n = parseInt(String(v ?? ""), 10); return isNaN(n) ? null : n; };
export const validEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

export function makeRef() {
  const a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 5; i++) s += a[Math.floor(Math.random() * a.length)];
  return "SWM-" + s;
}

export type BookingInput = {
  program_slug: string; session_id?: number | string | null; name: string; phone: string; email: string;
  participants?: number | string; preferred_date?: string; school_name?: string; grade?: string; students?: number | string;
  event_type?: string; event_location?: string; guests?: number | string; notes?: string; source?: string; lang?: Lang;
};

export async function createBooking(input: BookingInput) {
  const program = await getProgram(clip(input.program_slug, 120));
  if (!program) return { ok: false as const, error: "programme_not_found" };
  const name = clip(input.name, 120), phone = clip(input.phone, 40), email = clip(input.email, 160);
  if (!name || (!phone && !email)) return { ok: false as const, error: "missing_contact" };
  if (email && !validEmail(email)) return { ok: false as const, error: "invalid_email" };
  const participants = Math.max(1, Math.min(200, int(input.participants) || 1));

  let session = null as (typeof program.sessions)[number] | null;
  if (program.booking_mode === "book") {
    const sid = int(input.session_id);
    session = program.sessions.find((s) => s.id === sid) || program.sessions.find((s) => s.status === "open") || null;
    if (!session) return { ok: false as const, error: "no_open_session" };
    if (session.status !== "open") return { ok: false as const, error: "session_closed" };
    if (session.left < participants) return { ok: false as const, error: "not_enough_seats", seats_left: session.left };
  }
  const price = program.booking_mode === "book" ? unitPrice(program, session) : null;
  const amount = price?.unit != null ? price.unit * participants : null;
  const lang: Lang = input.lang === "ar" ? "ar" : "en";

  let ref = makeRef();
  for (let i = 0; i < 4 && (await one("SELECT 1 FROM bookings WHERE ref=$1", [ref])); i++) ref = makeRef();

  const row = await one(
    `INSERT INTO bookings(ref,program_id,session_id,program_title,session_label,name,phone,email,participants,preferred_date,
      school_name,grade,students,event_type,event_location,guests,notes,amount,currency,source,lang)
     VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21) RETURNING *`,
    [ref, program.id, session?.id ?? null, program.title_en, session ? session.label_en || `${session.start_date} → ${session.end_date}` : "",
      name, phone, email, participants, clip(input.preferred_date, 40), clip(input.school_name, 160), clip(input.grade, 80),
      int(input.students), clip(input.event_type, 80), clip(input.event_location, 160), int(input.guests), clip(input.notes, 2000),
      amount, program.currency || "AED", clip(input.source || "website", 20), lang]
  );

  const s = await getSettings();
  const summary = [
    `Booking ${ref}`, `Programme: ${program.title_en}`, session ? `Date: ${session.label_en} (${session.start_date} → ${session.end_date})` : "",
    `Name: ${name}`, `Phone: ${phone}`, `Email: ${email}`, `Participants: ${participants}`,
    input.school_name ? `School: ${input.school_name} · ${input.grade || ""} · ${input.students || ""} students` : "",
    input.event_type ? `Event: ${input.event_type} · ${input.event_location || ""} · ${input.guests || ""} guests` : "",
    input.preferred_date ? `Preferred date: ${input.preferred_date}` : "",
    amount != null ? `Amount: ${program.currency} ${amount}` : "", input.notes ? `Notes: ${input.notes}` : "", `Source: ${input.source || "website"}`,
  ].filter(Boolean).join("\n");
  notifyTeam(`New booking ${ref} — ${program.title_en}`, summary);
  if (email) {
    const pay = lang === "ar" ? s.payment_note_ar : s.payment_note_en;
    const bank = [s.bank_name && `Bank: ${s.bank_name}`, s.bank_account_name && `Account name: ${s.bank_account_name}`, s.bank_iban && `IBAN: ${s.bank_iban}`, s.bank_swift && `SWIFT: ${s.bank_swift}`].filter(Boolean).join("\n");
    sendMail(email, lang === "ar" ? `تم استلام طلب الحجز ${ref}` : `We received your booking request ${ref}`,
      (lang === "ar" ? `مرحبًا ${name}،\n\nشكرًا لك! استلمنا طلبك.\n\n` : `Hello ${name},\n\nThank you — we received your request.\n\n`) + summary +
      (amount != null ? `\n\n${pay}\n${bank}` : "") + `\n\nThe Swarm by Meriem · ${s.contact_phone} · ${s.contact_email}`);
  }
  return { ok: true as const, ref, amount, currency: program.currency || "AED", booking: row, program, session };
}

export type LeadInput = {
  type?: string; name?: string; email?: string; phone?: string; organisation?: string; subject?: string;
  message?: string; program_slug?: string; source?: string; lang?: string;
};
const LEAD_TYPES = ["contact", "training", "school", "event", "workshop", "tasting", "community", "membership", "hosting", "gift", "research", "relocation", "partnership", "brochure", "chat", "other"];

export async function createLead(input: LeadInput) {
  const name = clip(input.name, 120), email = clip(input.email, 160), phone = clip(input.phone, 40);
  if (!name && !email && !phone) return { ok: false as const, error: "missing_contact" };
  if (email && !validEmail(email)) return { ok: false as const, error: "invalid_email" };
  const type = LEAD_TYPES.includes(String(input.type)) ? String(input.type) : "contact";
  const row = await one(
    `INSERT INTO leads(type,name,email,phone,organisation,subject,message,program_slug,source,lang)
     VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING id`,
    [type, name, email, phone, clip(input.organisation, 160), clip(input.subject, 200), clip(input.message, 4000),
      clip(input.program_slug, 120), clip(input.source || "website", 20), input.lang === "ar" ? "ar" : "en"]
  );
  notifyTeam(`New ${type} lead — ${name || email || phone}`,
    [`Type: ${type}`, `Name: ${name}`, `Email: ${email}`, `Phone: ${phone}`, input.organisation && `Organisation: ${input.organisation}`,
      input.program_slug && `Programme: ${input.program_slug}`, `Message: ${input.message || ""}`, `Source: ${input.source || "website"}`].filter(Boolean).join("\n"));
  return { ok: true as const, id: row?.id as number };
}

/** Simple in-memory rate limit per key */
const g = globalThis as unknown as { __rl?: Map<string, number[]> };
export function rateLimit(key: string, max = 8, windowMs = 60_000) {
  if (!g.__rl) g.__rl = new Map();
  const now = Date.now();
  const arr = (g.__rl.get(key) || []).filter((t) => now - t < windowMs);
  arr.push(now);
  g.__rl.set(key, arr);
  return arr.length <= max;
}
export { q };
