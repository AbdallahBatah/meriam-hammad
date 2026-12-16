import "server-only";
import { q, one, num } from "./db";

export type Session = {
  id: number; program_id: number; label_en: string; label_ar: string; start_date: string; end_date: string;
  schedule_en: string; schedule_ar: string; seats: number; booked: number; left: number;
  price: number | null; discount_price: number | null; status: string;
};
export type Program = Record<string, any> & {
  id: number; slug: string; category: string; booking_mode: "book" | "request" | "enquire";
  price: number | null; discount_price: number | null; currency: string; sessions: Session[];
};

function normSession(s: any): Session {
  const seats = Number(s.seats) || 0;
  const booked = Number(s.booked) || 0;
  return { ...s, seats, booked, left: Math.max(0, seats - booked), price: num(s.price), discount_price: num(s.discount_price) };
}

export async function getPrograms(opts: { category?: string; all?: boolean } = {}): Promise<Program[]> {
  const where: string[] = [];
  const params: unknown[] = [];
  if (!opts.all) where.push("published = TRUE");
  if (opts.category) { params.push(opts.category); where.push(`category = $${params.length}`); }
  const rows = await q(`SELECT * FROM programs ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY sort, id`, params);
  const sess = await sessionsFor(rows.map((r) => r.id));
  return rows.map((r) => ({
    ...(r as any),
    price: num(r.price),
    discount_price: num(r.discount_price),
    sessions: sess.filter((s) => s.program_id === r.id),
  }));
}

export async function sessionsFor(ids: number[], upcomingOnly = true): Promise<Session[]> {
  if (!ids.length) return [];
  const today = new Date().toISOString().slice(0, 10);
  const rows = await q(
    `SELECT s.*, COALESCE((SELECT SUM(b.participants) FROM bookings b WHERE b.session_id=s.id AND b.status<>'cancelled'),0) AS booked
     FROM sessions s WHERE s.program_id = ANY($1::int[]) ${upcomingOnly ? "AND (s.end_date='' OR s.end_date >= $2)" : ""}
     ORDER BY s.start_date`,
    upcomingOnly ? [ids, today] : [ids]
  );
  return rows.map(normSession);
}

export async function getProgram(slug: string): Promise<Program | null> {
  const r = await one("SELECT * FROM programs WHERE slug=$1 AND published=TRUE", [slug]);
  if (!r) return null;
  const sessions = await sessionsFor([r.id]);
  return { ...(r as any), price: num(r.price), discount_price: num(r.discount_price), sessions };
}

export async function nextSession() {
  const r = await one(
    `SELECT s.*, p.slug, p.title_en, p.title_ar, p.price AS p_price, p.discount_price AS p_discount, p.discount_label_en, p.discount_label_ar,
       COALESCE((SELECT SUM(b.participants) FROM bookings b WHERE b.session_id=s.id AND b.status<>'cancelled'),0) AS booked
     FROM sessions s JOIN programs p ON p.id=s.program_id
     WHERE p.published=TRUE AND p.booking_mode='book' AND s.status='open' AND s.start_date >= $1
     ORDER BY s.start_date LIMIT 1`,
    [new Date().toISOString().slice(0, 10)]
  );
  if (!r) return null;
  const s = normSession(r);
  return { ...s, slug: r.slug as string, title_en: r.title_en as string, title_ar: r.title_ar as string,
    discount_label_en: r.discount_label_en as string, discount_label_ar: r.discount_label_ar as string,
    price: s.price ?? num(r.p_price), discount_price: s.discount_price ?? (s.price == null ? num(r.p_discount) : null) };
}

/** Effective unit price for a session/program */
export function unitPrice(p: Program, s?: Session | null) {
  const base = s?.price ?? p.price;
  const disc = s ? (s.price != null ? s.discount_price : p.discount_price) : p.discount_price;
  return { base, disc, unit: disc ?? base };
}

export const getFaqs = (category?: string) =>
  q(`SELECT * FROM faqs WHERE published=TRUE ${category ? "AND category=$1" : ""} ORDER BY sort, id`, category ? [category] : []);
export const getProjects = () => q("SELECT * FROM projects WHERE published=TRUE ORDER BY sort, id");
export const getPosts = () => q("SELECT * FROM posts WHERE published=TRUE ORDER BY published_at DESC, id DESC");
export const getPost = (slug: string) => one("SELECT * FROM posts WHERE slug=$1 AND published=TRUE", [slug]);
export const getGallery = () =>
  q("SELECT id, alt_en, alt_ar, category, width, height FROM media WHERE in_gallery=TRUE ORDER BY sort, id DESC");
