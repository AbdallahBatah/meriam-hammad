import { one } from "@/lib/db";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const n = parseInt(id, 10);
  if (!n) return new Response("Not found", { status: 404 });
  const m = await one<{ data: Buffer | Uint8Array; mime: string }>("SELECT data, mime FROM media WHERE id=$1", [n]);
  if (!m) return new Response("Not found", { status: 404 });
  const buf = m.data instanceof Uint8Array ? m.data : new Uint8Array(m.data as any);
  return new Response(buf as unknown as BodyInit, {
    headers: { "content-type": m.mime, "cache-control": "public, max-age=31536000, immutable" },
  });
}
