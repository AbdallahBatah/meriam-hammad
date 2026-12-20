/** Client-side conversion tracking. Each pixel fires only if its ID is set in Admin → SEO. */
type W = Window & {
  fbq?: (...a: unknown[]) => void;
  gtag?: (...a: unknown[]) => void;
  ttq?: { track: (e: string, d?: unknown) => void };
  __swarmAds?: { sendTo?: string };
};

export function track(event: "lead" | "whatsapp" | "booking", data: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  const w = window as W;
  try {
    if (event === "lead" || event === "booking") {
      w.fbq?.("track", "Lead", data);
      w.gtag?.("event", "generate_lead", data);
      if (w.__swarmAds?.sendTo) w.gtag?.("event", "conversion", { send_to: w.__swarmAds.sendTo });
      w.ttq?.track("SubmitForm", data);
    }
    if (event === "whatsapp") {
      w.fbq?.("track", "Contact", data);
      w.gtag?.("event", "contact_whatsapp", data);
      w.ttq?.track("Contact", data);
    }
  } catch {}
}

const KEY = "swarm-visitor";
export type Visitor = { name?: string; phone?: string; email?: string };
export function rememberVisitor(v: Visitor) {
  try { localStorage.setItem(KEY, JSON.stringify(v)); } catch {}
}
export function recallVisitor(): Visitor {
  try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; }
}
