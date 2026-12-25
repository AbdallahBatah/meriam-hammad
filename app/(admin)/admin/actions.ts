"use server";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { q, one } from "@/lib/db";
import { createSession, destroySession, requireUser, can } from "@/lib/auth";
import { RESOURCES, columnsOf } from "@/lib/resources";
import { DEFAULTS } from "@/lib/content-defaults";
import { clearContentCache } from "@/lib/content";
import { clearSettingsCache } from "@/lib/settings";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const refresh = () => revalidatePath("/", "layout");

/* ───────── Auth */
export async function login(_: unknown, fd: FormData) {
  const email = str(fd, "email").toLowerCase();
  const pass = str(fd, "password");
  const u = await one("SELECT * FROM users WHERE lower(email)=$1 AND active=TRUE", [email]);
  if (!u || !(await bcrypt.compare(pass, u.password_hash))) return { error: "Wrong email or password." };
  await q("UPDATE users SET last_login=NOW() WHERE id=$1", [u.id]);
  await createSession({ id: u.id, email: u.email, name: u.name, role: u.role });
  redirect("/admin");
}
export async function logout() {
  await destroySession();
  redirect("/admin/login");
}

/* ───────── Generic resources */
export async function saveResource(resource: string, id: number | null, fd: FormData) {
  const r = RESOURCES[resource];
  if (!r) throw new Error("Unknown resource");
  await requireUser(r.area);
  const fail = (msg: string): never => redirect(`/admin/r/${resource}/${id || "new"}?error=${encodeURIComponent(msg)}`);
  const cols = columnsOf(r);
  const names: string[] = [];
  const vals: unknown[] = [];
  for (const { col, f } of cols) {
    let v: unknown = fd.get(col);
    if (f.type === "bool") v = fd.get(col) === "on";
    else if (f.type === "number" || (f.type === "select" && col === "program_id")) { const s = String(v ?? "").trim(); v = s === "" ? null : Number(s); }
    else if (f.type === "slug") v = String(v ?? "").toLowerCase().trim().replace(/[^a-z0-9؀-ۿ-]+/g, "-").replace(/^-+|-+$/g, "");
    else v = String(v ?? "").trim();
    if (f.required && (v === "" || v === null) && !(f.bi && col.endsWith("_ar"))) fail(`${f.label} is required.`);
    names.push(col); vals.push(v);
  }
  let err = "";
  try {
    if (id) {
      vals.push(id);
      await q(`UPDATE ${r.table} SET ${names.map((n, i) => `${n}=$${i + 1}`).join(",")} WHERE id=$${vals.length}`, vals);
    } else {
      const row = await one(`INSERT INTO ${r.table}(${names.join(",")}) VALUES(${names.map((_, i) => "$" + (i + 1)).join(",")}) RETURNING id`, vals);
      id = row?.id;
    }
  } catch (e: any) {
    err = String(e?.message).includes("unique") ? "That slug is already used. Choose another." : String(e?.message || e);
  }
  if (err) fail(err);
  refresh();
  redirect(`/admin/r/${resource}?saved=1`);
}

export async function deleteResource(resource: string, id: number) {
  const r = RESOURCES[resource];
  if (!r) redirect("/admin");
  await requireUser(r.area);
  await q(`DELETE FROM ${r.table} WHERE id=$1`, [id]);
  refresh();
  redirect(`/admin/r/${resource}?deleted=1`);
}

/* ───────── Content */
export async function saveContent(fd: FormData) {
  await requireUser("content");
  const keys = new Set<string>();
  for (const k of fd.keys()) { const m = k.match(/^(en|ar)::(.+)$/); if (m && DEFAULTS[m[2]]) keys.add(m[2]); }
  for (const key of keys) {
    const en = String(fd.get("en::" + key) ?? ""), ar = String(fd.get("ar::" + key) ?? "");
    const d = DEFAULTS[key];
    if (en === d.en && ar === d.ar) { await q("DELETE FROM content WHERE key=$1", [key]); continue; }
    await q("INSERT INTO content(key,en,ar,updated_at) VALUES($1,$2,$3,NOW()) ON CONFLICT(key) DO UPDATE SET en=EXCLUDED.en, ar=EXCLUDED.ar, updated_at=NOW()", [key, en, ar]);
  }
  clearContentCache();
  refresh();
  redirect(`/admin/content?group=${encodeURIComponent(str(fd, "_group"))}&saved=1`);
}
export async function resetContent(key: string, group: string) {
  await requireUser("content");
  await q("DELETE FROM content WHERE key=$1", [key]);
  clearContentCache();
  refresh();
  redirect(`/admin/content?group=${encodeURIComponent(group)}&saved=1`);
}

/* ───────── Media */
async function processImage(file: File) {
  const buf = Buffer.from(await file.arrayBuffer());
  if (file.type === "application/pdf") return { data: buf, mime: "application/pdf", width: null, height: null };
  if (!/^image\/(jpeg|png|webp|gif|avif|heic|heif)$/.test(file.type)) throw new Error("Unsupported file type: " + file.type);
  const sharp = (await import("sharp")).default;
  const img = sharp(buf, { failOn: "none" }).rotate();
  const out = await img.resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true }).webp({ quality: 82 }).toBuffer({ resolveWithObject: true });
  return { data: out.data, mime: "image/webp", width: out.info.width, height: out.info.height };
}

export async function uploadMedia(fd: FormData) {
  await requireUser("media");
  const files = fd.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  const category = str(fd, "category") || "general";
  const gallery = fd.get("in_gallery") === "on";
  for (const f of files) {
    const p = await processImage(f);
    await q("INSERT INTO media(filename,mime,data,width,height,size,category,in_gallery,alt_en) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9)",
      [f.name, p.mime, p.data, p.width, p.height, p.data.length, category, gallery && p.mime.startsWith("image/"), f.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ")]);
  }
  refresh();
  redirect("/admin/media?saved=1");
}
export async function updateMedia(id: number, fd: FormData) {
  await requireUser("media");
  await q("UPDATE media SET alt_en=$1, alt_ar=$2, category=$3, in_gallery=$4, sort=$5 WHERE id=$6",
    [str(fd, "alt_en"), str(fd, "alt_ar"), str(fd, "category") || "general", fd.get("in_gallery") === "on", Number(str(fd, "sort") || 0), id]);
  const file = fd.get("replace");
  if (file instanceof File && file.size > 0) {
    const p = await processImage(file);
    await q("UPDATE media SET data=$1, mime=$2, width=$3, height=$4, size=$5, filename=$6 WHERE id=$7", [p.data, p.mime, p.width, p.height, p.data.length, file.name, id]);
  }
  refresh();
  redirect("/admin/media?saved=1");
}
export async function deleteMedia(id: number) {
  await requireUser("media");
  await q("DELETE FROM media WHERE id=$1", [id]);
  refresh();
  redirect("/admin/media?deleted=1");
}

/* ───────── Bookings & payments */
async function recomputePayment(bookingId: number) {
  const b = await one("SELECT amount FROM bookings WHERE id=$1", [bookingId]);
  if (!b) return;
  const paid = await one("SELECT COALESCE(SUM(amount),0) AS s, COUNT(*) FILTER (WHERE status='refunded') AS r FROM payments WHERE booking_id=$1 AND status IN ('paid','refunded')", [bookingId]);
  const sumPaid = Number((await one("SELECT COALESCE(SUM(amount),0) AS s FROM payments WHERE booking_id=$1 AND status='paid'", [bookingId]))?.s || 0);
  const amount = Number(b.amount || 0);
  let status = "unpaid";
  if (Number(paid?.r) > 0 && sumPaid === 0) status = "refunded";
  else if (sumPaid > 0 && amount > 0 && sumPaid < amount) status = "partial";
  else if (sumPaid > 0) status = "paid";
  await q("UPDATE bookings SET payment_status=$1 WHERE id=$2", [status, bookingId]);
}

export async function updateBooking(id: number, fd: FormData) {
  await requireUser("bookings");
  const amount = str(fd, "amount");
  await q("UPDATE bookings SET status=$1, notes=$2, amount=$3, participants=$4 WHERE id=$5",
    [str(fd, "status") || "new", str(fd, "notes"), amount === "" ? null : Number(amount), Math.max(1, Number(str(fd, "participants") || 1)), id]);
  await recomputePayment(id);
  refresh();
  redirect(`/admin/bookings/${id}?saved=1`);
}
export async function setBookingStatus(id: number, status: string) {
  await requireUser("bookings");
  if (!["new", "confirmed", "completed", "cancelled"].includes(status)) return;
  await q("UPDATE bookings SET status=$1 WHERE id=$2", [status, id]);
  refresh();
}
export async function deleteBooking(id: number) {
  await requireUser("bookings");
  await q("DELETE FROM bookings WHERE id=$1", [id]);
  refresh();
  redirect("/admin/bookings?deleted=1");
}

export async function addPayment(fd: FormData) {
  await requireUser("payments");
  const ref = str(fd, "booking_ref").toUpperCase();
  const b = ref ? await one("SELECT id, name, currency FROM bookings WHERE ref=$1", [ref]) : undefined;
  const amount = Number(str(fd, "amount") || 0);
  if (!amount) redirect("/admin/payments?error=amount");
  await q("INSERT INTO payments(booking_id,booking_ref,payer,amount,currency,method,status,reference,notes,paid_at) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)",
    [b?.id ?? null, ref, str(fd, "payer") || b?.name || "", amount, b?.currency || "AED", str(fd, "method") || "bank_transfer", str(fd, "status") || "paid", str(fd, "reference"), str(fd, "notes"), str(fd, "paid_at") || new Date().toISOString().slice(0, 10)]);
  if (b) {
    await recomputePayment(b.id);
    if (str(fd, "status") === "paid") await q("UPDATE bookings SET status='confirmed' WHERE id=$1 AND status='new'", [b.id]);
  }
  refresh();
  const back = str(fd, "_back");
  redirect(back.startsWith("/admin") ? back : "/admin/payments?saved=1");
}
export async function setPaymentStatus(id: number, status: string) {
  await requireUser("payments");
  if (!["pending", "paid", "refunded", "failed"].includes(status)) return;
  const p = await one("UPDATE payments SET status=$1 WHERE id=$2 RETURNING booking_id", [status, id]);
  if (p?.booking_id) await recomputePayment(p.booking_id);
  refresh();
}
export async function deletePayment(id: number) {
  await requireUser("payments");
  const p = await one("DELETE FROM payments WHERE id=$1 RETURNING booking_id", [id]);
  if (p?.booking_id) await recomputePayment(p.booking_id);
  refresh();
  redirect("/admin/payments?deleted=1");
}

/* ───────── Leads */
export async function setLeadStatus(id: number, status: string) {
  await requireUser("leads");
  if (!["new", "contacted", "qualified", "won", "closed"].includes(status)) return;
  await q("UPDATE leads SET status=$1 WHERE id=$2", [status, id]);
  refresh();
}
export async function deleteLead(id: number) {
  await requireUser("leads");
  await q("DELETE FROM leads WHERE id=$1", [id]);
  refresh();
  redirect("/admin/leads?deleted=1");
}
export async function deleteChat(id: string) {
  await requireUser("chats");
  await q("DELETE FROM chats WHERE id=$1", [id]);
  refresh();
  redirect("/admin/chats?deleted=1");
}

/* ───────── Settings & SEO */
const SETTING_KEYS = [
  "site_url", "contact_email", "contact_phone", "whatsapp", "address_en", "address_ar", "map_embed", "instagram", "facebook", "linkedin", "youtube", "tiktok",
  "notify_email", "bank_name", "bank_account_name", "bank_iban", "bank_swift", "payment_note_en", "payment_note_ar",
  "ai_enabled", "ai_model", "ai_extra", "llms_txt", "robots_extra", "ga4_id", "gsc_verification", "org_description_en", "org_description_ar",
  "site_theme", "home_hero", "meta_pixel_id", "google_ads_id", "google_ads_label", "tiktok_pixel_id",
];
export async function saveSettings(fd: FormData) {
  const u = await requireUser();
  const seoOnly = ["llms_txt", "robots_extra", "ga4_id", "gsc_verification", "org_description_en", "org_description_ar", "site_url", "meta_pixel_id", "google_ads_id", "google_ads_label", "tiktok_pixel_id"];
  for (const k of SETTING_KEYS) {
    if (!fd.has(k) && !(k === "ai_enabled" && fd.has("_ai"))) continue;
    if (!can(u, "settings") && !(seoOnly.includes(k) && can(u, "seo"))) continue;
    let v = String(fd.get(k) ?? "").trim();
    if (k === "ai_enabled") v = fd.get(k) === "on" ? "true" : "false";
    if (k === "whatsapp") v = v.replace(/[^0-9]/g, "");
    await q("INSERT INTO settings(key,value) VALUES($1,$2) ON CONFLICT(key) DO UPDATE SET value=EXCLUDED.value", [k, v]);
  }
  clearSettingsCache();
  refresh();
  const back = str(fd, "_back");
  redirect((back.startsWith("/admin") ? back : "/admin/settings") + "?saved=1");
}

export async function saveSeo(fd: FormData) {
  await requireUser("seo");
  const path = str(fd, "path");
  if (!path.startsWith("/")) redirect("/admin/seo?error=path");
  const vals = ["label", "title_en", "title_ar", "desc_en", "desc_ar", "keywords_en", "keywords_ar", "og_image", "changefreq"].map((k) => str(fd, k));
  await q(`INSERT INTO seo(path,label,title_en,title_ar,desc_en,desc_ar,keywords_en,keywords_ar,og_image,changefreq,noindex,in_sitemap,priority)
           VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
           ON CONFLICT(path) DO UPDATE SET label=EXCLUDED.label,title_en=EXCLUDED.title_en,title_ar=EXCLUDED.title_ar,desc_en=EXCLUDED.desc_en,desc_ar=EXCLUDED.desc_ar,
           keywords_en=EXCLUDED.keywords_en,keywords_ar=EXCLUDED.keywords_ar,og_image=EXCLUDED.og_image,changefreq=EXCLUDED.changefreq,noindex=EXCLUDED.noindex,in_sitemap=EXCLUDED.in_sitemap,priority=EXCLUDED.priority`,
    [path, ...vals, fd.get("noindex") === "on", fd.get("in_sitemap") === "on", Number(str(fd, "priority") || 0.5)]);
  refresh();
  redirect(`/admin/seo?path=${encodeURIComponent(path)}&saved=1`);
}
export async function deleteSeo(path: string) {
  await requireUser("seo");
  await q("DELETE FROM seo WHERE path=$1", [path]);
  refresh();
  redirect("/admin/seo?deleted=1");
}

/* ───────── Users */
export async function saveUser(id: number | null, fd: FormData) {
  const me = await requireUser("users");
  const email = str(fd, "email").toLowerCase();
  const name = str(fd, "name");
  const role = ["admin", "editor", "sales"].includes(str(fd, "role")) ? str(fd, "role") : "editor";
  const active = fd.get("active") === "on";
  const pass = str(fd, "password");
  if (!email) redirect("/admin/users?error=email");
  if (id) {
    if (id === me.id && (!active || role !== "admin")) redirect(`/admin/users?error=self`);
    await q("UPDATE users SET name=$1, email=$2, role=$3, active=$4 WHERE id=$5", [name, email, role, active, id]);
    if (pass) await q("UPDATE users SET password_hash=$1 WHERE id=$2", [await bcrypt.hash(pass, 10), id]);
  } else {
    if (pass.length < 8) redirect("/admin/users?error=password");
    try {
      await q("INSERT INTO users(name,email,password_hash,role,active) VALUES($1,$2,$3,$4,$5)", [name, email, await bcrypt.hash(pass, 10), role, active]);
    } catch { redirect("/admin/users?error=exists"); }
  }
  redirect("/admin/users?saved=1");
}
export async function deleteUser(id: number) {
  const me = await requireUser("users");
  if (id === me.id) redirect("/admin/users?error=self");
  await q("DELETE FROM users WHERE id=$1", [id]);
  redirect("/admin/users?deleted=1");
}
export async function changeMyPassword(fd: FormData) {
  const me = await requireUser();
  const cur = str(fd, "current"), next = str(fd, "next");
  const u = await one("SELECT password_hash FROM users WHERE id=$1", [me.id]);
  if (!u || !(await bcrypt.compare(cur, u.password_hash))) redirect("/admin/account?error=current");
  if (next.length < 8) redirect("/admin/account?error=short");
  await q("UPDATE users SET password_hash=$1 WHERE id=$2", [await bcrypt.hash(next, 10), me.id]);
  redirect("/admin/account?saved=1");
}
