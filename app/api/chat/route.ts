import { NextResponse } from "next/server";
import { runAgent } from "@/lib/agent";
import { rateLimit } from "@/lib/actions-core";

export const maxDuration = 60;

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit("chat:" + ip, 20)) return NextResponse.json({ reply: "Too many messages — please wait a moment.", actions: [] }, { status: 429 });
  const body = await req.json().catch(() => ({}));
  const lang = body.lang === "ar" ? "ar" : "en";
  const messages = Array.isArray(body.messages) ? body.messages.map((m: any) => ({ role: m.role === "model" ? "model" : "user", text: String(m.text || "").slice(0, 2000) })) : [];
  const sessionId = String(body.sessionId || "anon").replace(/[^a-z0-9]/gi, "").slice(0, 60) || "anon";
  try {
    const r = await runAgent({ sessionId, lang, messages });
    return NextResponse.json(r);
  } catch (e) {
    console.error("[chat]", e);
    return NextResponse.json({ reply: lang === "ar" ? "حدث خطأ، حاول مرة أخرى." : "Something went wrong, please try again.", actions: [] }, { status: 500 });
  }
}
