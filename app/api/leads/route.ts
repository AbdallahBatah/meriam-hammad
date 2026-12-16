import { NextResponse } from "next/server";
import { createLead, rateLimit } from "@/lib/actions-core";

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit("lead:" + ip, 6)) return NextResponse.json({ ok: false, error: "rate" }, { status: 429 });
  const body = await req.json().catch(() => ({}));
  if (body.website) return NextResponse.json({ ok: true });
  const r = await createLead({ ...body, source: "website" });
  return NextResponse.json(r, { status: r.ok ? 200 : 400 });
}
