import { NextResponse } from "next/server";
import { createBooking, rateLimit } from "@/lib/actions-core";

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit("book:" + ip, 6)) return NextResponse.json({ ok: false, error: "rate" }, { status: 429 });
  const body = await req.json().catch(() => ({}));
  if (body.website) return NextResponse.json({ ok: true, ref: "OK" });
  const r = await createBooking({ ...body, source: "website" });
  if (!r.ok) return NextResponse.json(r, { status: 400 });
  return NextResponse.json({ ok: true, ref: r.ref, amount: r.amount, currency: r.currency });
}
