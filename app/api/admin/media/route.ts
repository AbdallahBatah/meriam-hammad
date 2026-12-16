import { NextResponse } from "next/server";
import { currentUser, can } from "@/lib/auth";
import { q, one } from "@/lib/db";

export async function GET() {
  const u = await currentUser();
  if (!u) return NextResponse.json([], { status: 401 });
  const rows = await q("SELECT id, alt_en, mime FROM media ORDER BY id DESC LIMIT 400");
  return NextResponse.json(rows.map((r) => ({ id: r.id, url: `/media/${r.id}`, alt: r.alt_en, mime: r.mime })));
}

export async function POST(req: Request) {
  const u = await currentUser();
  if (!u || !(can(u, "media") || can(u, "content") || can(u, "programs"))) return NextResponse.json({ error: "unauthorised" }, { status: 401 });
  const fd = await req.formData();
  const f = fd.get("file");
  if (!(f instanceof File) || !f.size) return NextResponse.json({ error: "No file" }, { status: 400 });
  if (!/^image\/(jpeg|png|webp|gif|avif|heic|heif)$/.test(f.type)) return NextResponse.json({ error: "Please upload a JPG, PNG or WebP image." }, { status: 400 });
  const sharp = (await import("sharp")).default;
  const out = await sharp(Buffer.from(await f.arrayBuffer()), { failOn: "none" }).rotate().resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true }).webp({ quality: 82 }).toBuffer({ resolveWithObject: true });
  const row = await one("INSERT INTO media(filename,mime,data,width,height,size,alt_en) VALUES($1,'image/webp',$2,$3,$4,$5,$6) RETURNING id",
    [f.name, out.data, out.info.width, out.info.height, out.data.length, f.name.replace(/\.[^.]+$/, "")]);
  return NextResponse.json({ url: `/media/${row!.id}`, id: row!.id });
}
