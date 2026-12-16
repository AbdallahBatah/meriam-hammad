import { getSettings } from "@/lib/settings";
import { autoLlms } from "@/lib/llms";

export const dynamic = "force-dynamic";

export async function GET() {
  const s = await getSettings();
  const body = s.llms_txt?.trim() ? s.llms_txt : await autoLlms();
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" } });
}
