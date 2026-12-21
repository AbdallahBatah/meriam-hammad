import "server-only";
import { q } from "./db";
import { getSettings, siteUrl } from "./settings";
import { getPrograms, getFaqs, unitPrice } from "./data";
import { createBooking, createLead } from "./actions-core";
import { href, type Lang } from "./i18n";
import { plain } from "./md";

type Part = Record<string, any>;
type Content = { role: "user" | "model"; parts: Part[] };
export type ChatAction = { label: string; href: string };

const TOOLS = [{
  functionDeclarations: [
    {
      name: "create_booking",
      description: "Create a booking or booking request for a programme once the visitor has confirmed the programme, date (for programmes with dates) and given their full name and phone or email. Never invent details.",
      parameters: {
        type: "object",
        properties: {
          program_slug: { type: "string", description: "Programme slug from the knowledge list" },
          session_id: { type: "integer", description: "Session id for programmes with dates" },
          name: { type: "string" }, phone: { type: "string" }, email: { type: "string" },
          participants: { type: "integer" }, preferred_date: { type: "string", description: "YYYY-MM-DD for requests without fixed dates" },
          school_name: { type: "string" }, grade: { type: "string" }, students: { type: "integer" },
          event_type: { type: "string" }, event_location: { type: "string" }, guests: { type: "integer" },
          notes: { type: "string" },
        },
        required: ["program_slug", "name"],
      },
    },
    {
      name: "save_lead",
      description: "Save the visitor's contact details and request as a lead for the team (enquiries, brochure requests, swarm relocation, partnerships, anything that is not a direct booking).",
      parameters: {
        type: "object",
        properties: {
          name: { type: "string" }, phone: { type: "string" }, email: { type: "string" },
          type: { type: "string", enum: ["training", "tasting", "school", "workshop", "event", "community", "membership", "hosting", "gift", "research", "relocation", "partnership", "brochure", "chat", "other"] },
          message: { type: "string", description: "Short summary of what the visitor needs" },
          organisation: { type: "string" },
        },
        required: ["type", "message"],
      },
    },
    {
      name: "payment_instructions",
      description: "Get payment status and payment instructions for an existing booking reference (format SWM-XXXXX).",
      parameters: { type: "object", properties: { booking_ref: { type: "string" } }, required: ["booking_ref"] },
    },
    {
      name: "whatsapp_handoff",
      description: "Give the visitor a WhatsApp link to a human team member, with a short summary prefilled. Use when a human answer is needed, for urgent swarm situations, or when asked.",
      parameters: { type: "object", properties: { summary: { type: "string" } }, required: ["summary"] },
    },
  ],
}];

async function knowledge(lang: Lang) {
  const [s, programs, faqs] = await Promise.all([getSettings(), getPrograms(), getFaqs()]);
  const base = siteUrl(s);
  const progText = programs.map((p) => {
    const sess = p.sessions.map((x) => {
      const u = unitPrice(p, x);
      return `    - session_id ${x.id}: ${x.label_en} (${x.start_date} to ${x.end_date}) · ${x.schedule_en} · status ${x.status} · seats left ${x.left} · price ${u.base ?? "-"} ${p.currency}${u.disc != null ? ` (discounted to ${u.disc} ${p.currency}: ${p.discount_label_en})` : ""}`;
    }).join("\n");
    return `- slug: ${p.slug} | ${p.title_en} / ${p.title_ar} | category ${p.category} | booking mode: ${p.booking_mode === "book" ? "bookable with dates and fee" : p.booking_mode === "request" ? "booking REQUEST with preferred date; fees shared via brochure" : "enquiry only (save a lead)"}\n  Summary: ${plain(p.summary_en)}\n  Duration: ${p.duration_en} · Audience: ${p.audience_en}\n  Includes: ${p.includes_en.replace(/\n/g, "; ")}\n  Page: ${base}${href(lang, "/programs/" + p.slug)}${sess ? "\n  Dates:\n" + sess : ""}`;
  }).join("\n");
  const faqText = faqs.map((f) => `Q: ${f.q_en}\nA: ${f.a_en}`).join("\n");
  return { s, base, text: `ORGANISATION\n${s.org_description_en}\nFounder: Dr. Meriem Hammal ("Bee Fairy Lady"), veterinarian and professional beekeeper specialised in royal jelly and queen breeding (she is NOT an entomologist — never call her one); President of the North Africa Youth Beekeeping Commission; member of the Honey Quality Commission, Apimondia Africa.\nContact: WhatsApp/phone ${s.contact_phone}, email ${s.contact_email}, ${s.address_en}.\n\nSITE STRUCTURE & SERVICES\n- BeeSchool (${base}${href(lang, "/b-school")}): the School of Beekeeping & Pollinator Science. Professional courses (Certified Novice Beekeeping Course, Ethical Swarm Relocation Training, Queen Breeding & Selection, Royal Jelly Production, Honey Tasting & Sensory Evaluation Techniques); Host Beehives (apiary installation, management and maintenance at homes, farms, schools and companies — enquiry, lead type "hosting"); School Education (school apiaries, biodiversity education, student programmes, school visits).\n- Workshops & experiences (${base}${href(lang, "/workshop")}): individual experiences — Meet the Bees, honey extraction, honey tasting, beeswax candle making, kids' workshops; corporate events — team building, sustainability workshops, employee wellbeing, CSR, bespoke experiences (lead type "event").\n- Research & innovation (${base}${href(lang, "/research")}): native bee genetics; bees, autism & wellbeing; AI & smart beekeeping (hive monitoring). Research collaborations: lead type "research". Do not name research partners.\n- Gift Shop (${base}${href(lang, "/gift-shop")}): premium honey boxes, seasonal honey collections, corporate gifts, customised gift boxes — orders by enquiry (lead type "gift"); no online checkout or prices yet.\n- Community & Membership (${base}${href(lang, "/community")}): field trips to commercial apiaries, guided hive inspections, seasonal honey boxes; later: priority bookings, member discounts, community talks (lead type "membership").\n\nPROGRAMMES\n${progText}\n\nPAYMENT\n${s.payment_note_en}${s.bank_iban ? `\nBank: ${s.bank_name} · Account name: ${s.bank_account_name} · IBAN: ${s.bank_iban}${s.bank_swift ? " · SWIFT: " + s.bank_swift : ""}` : "\nBank details are sent by the team after booking."}\nOnline card payment is not available yet.\n\nFAQ\n${faqText}\n\nEXTRA NOTES FROM THE TEAM\n${s.ai_extra || "-"}` };
}

function systemPrompt(lang: Lang, k: string, today: string) {
  return `You are "Bee guide", the AI assistant on the website of The Swarm by Meriem (UAE). Today is ${today}.
Reply in the visitor's language (Arabic or English, default ${lang === "ar" ? "Arabic" : "English"}). Use warm, concise, professional language — 1 to 4 short paragraphs, no markdown headings, no tables.
Use ONLY the knowledge below for facts (dates, fees, seats, services). If something is not covered, say you'll connect them with the team and offer WhatsApp. Never invent prices, dates, locations, certifications or discounts.
Booking flow: help the visitor choose a programme and date, then collect full name, mobile/WhatsApp and email (and for schools: school name, grade, number of students; for events: event type, location, guests, preferred date). Confirm the summary and the total in one message, then call create_booking. After booking, share the booking reference and explain payment (the seat is confirmed after payment).
For enquiry-only programmes, host beehives, gift orders, membership, research collaborations, brochure requests, swarm relocation or partnership topics, collect name + phone or email and call save_lead.
For an active swarm on someone's property: safety first (keep distance, don't spray, keep children and pets away) and offer the WhatsApp handoff.
Do not give medical advice about stings or allergies beyond suggesting they seek medical help if they react.

KNOWLEDGE
${k}`;
}

export async function runAgent(opts: { sessionId: string; lang: Lang; messages: { role: "user" | "model"; text: string }[] }) {
  const { s, base, text } = await knowledge(opts.lang);
  const apiKey = process.env.GEMINI_API_KEY;
  const actions: ChatAction[] = [];
  const wa = (msg: string) => `https://wa.me/${s.whatsapp}?text=${encodeURIComponent(msg)}`;

  if (!apiKey || s.ai_enabled === "false") {
    actions.push({ label: "WhatsApp", href: wa("Hello The Swarm!") });
    return {
      reply: opts.lang === "ar"
        ? "المساعد الذكي غير مفعّل حاليًا. يسعد فريقنا بالرد عليك مباشرة عبر واتساب أو من صفحة الحجز."
        : "The AI assistant isn't switched on yet. Our team will gladly help you on WhatsApp or through the booking page.",
      actions,
    };
  }

  const contents: Content[] = opts.messages
    .filter((m) => m.text && m.text.trim())
    .slice(-16)
    .map((m) => ({ role: m.role === "model" ? "model" : "user", parts: [{ text: m.text.slice(0, 2000) }] }));
  while (contents.length && contents[0].role !== "user") contents.shift();
  if (!contents.length || contents[contents.length - 1].role !== "user") return { reply: "…", actions };

  const model = s.ai_model || process.env.GEMINI_MODEL || "gemini-3.6-flash";
  const url = `${process.env.GEMINI_BASE_URL || "https://generativelanguage.googleapis.com/v1beta"}/models/${encodeURIComponent(model)}:generateContent`;
  const sys = systemPrompt(opts.lang, text, new Date().toISOString().slice(0, 10));
  let reply = "";
  let bookingRef = "";

  for (let round = 0; round < 5; round++) {
    const res = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: sys }] }, contents, tools: TOOLS, generationConfig: { maxOutputTokens: 1200 } }),
    });
    if (!res.ok) {
      console.error("[gemini]", res.status, (await res.text()).slice(0, 500));
      actions.push({ label: "WhatsApp", href: wa("Hello The Swarm!") });
      reply = opts.lang === "ar" ? "عذرًا، واجهت مشكلة تقنية. تواصل معنا عبر واتساب وسنساعدك فورًا." : "Sorry — I hit a technical issue. Message us on WhatsApp and we'll help right away.";
      break;
    }
    const data = await res.json();
    const cand = data?.candidates?.[0]?.content as Content | undefined;
    const parts: Part[] = cand?.parts || [];
    const calls = parts.filter((p) => p.functionCall);
    const textOut = parts.filter((p) => typeof p.text === "string" && !p.thought).map((p) => p.text).join("").trim();
    if (!calls.length) { reply = textOut; break; }

    contents.push({ role: "model", parts });
    const responses: Part[] = [];
    for (const c of calls) {
      const { name, args = {}, id } = c.functionCall;
      let result: Record<string, unknown> = {};
      try {
        if (name === "create_booking") {
          const r = await createBooking({ ...args, source: "ai", lang: opts.lang });
          if (r.ok) {
            bookingRef = r.ref;
            const link = base + href(opts.lang, "/book/thanks") + "?ref=" + r.ref;
            actions.push({ label: (opts.lang === "ar" ? "حجز " : "Booking ") + r.ref, href: href(opts.lang, "/book/thanks") + "?ref=" + r.ref });
            result = { ok: true, booking_ref: r.ref, amount: r.amount, currency: r.currency, details_page: link };
          } else result = r;
        } else if (name === "save_lead") {
          const r = await createLead({ ...args, source: "ai", lang: opts.lang });
          result = r.ok ? { ok: true, message: "Saved. The team will contact the visitor within one working day." } : r;
          if (r.ok) await q("UPDATE chats SET lead_id=$1 WHERE id=$2", [r.id, opts.sessionId]).catch(() => {});
        } else if (name === "payment_instructions") {
          const b = (await q("SELECT ref, program_title, amount, currency, payment_status, status FROM bookings WHERE ref=$1", [String(args.booking_ref || "").toUpperCase().trim()]))[0];
          result = b ? { ok: true, ...b, instructions: opts.lang === "ar" ? s.payment_note_ar : s.payment_note_en, bank: s.bank_iban ? { bank: s.bank_name, account_name: s.bank_account_name, iban: s.bank_iban, swift: s.bank_swift } : "Bank details will be sent by the team." } : { ok: false, error: "booking_not_found" };
        } else if (name === "whatsapp_handoff") {
          const link = wa(String(args.summary || "Hello The Swarm!").slice(0, 500));
          actions.push({ label: opts.lang === "ar" ? "تحدّث مع الفريق عبر واتساب" : "Continue on WhatsApp", href: link });
          result = { ok: true, link };
        } else result = { ok: false, error: "unknown_tool" };
      } catch (e) {
        result = { ok: false, error: String(e).slice(0, 200) };
      }
      responses.push({ functionResponse: { ...(id ? { id } : {}), name, response: result } });
    }
    contents.push({ role: "user", parts: responses });
    if (round === 4) reply = textOut || (opts.lang === "ar" ? "تم. هل تحتاج شيئًا آخر؟" : "Done. Anything else I can help with?");
  }

  // transcript for the admin panel
  try {
    const transcript = JSON.stringify([...opts.messages.slice(-30), { role: "model", text: reply }]);
    await q(
      `INSERT INTO chats(id,lang,transcript,booking_ref) VALUES($1,$2,$3,$4)
       ON CONFLICT (id) DO UPDATE SET transcript=EXCLUDED.transcript, updated_at=NOW(), booking_ref=CASE WHEN EXCLUDED.booking_ref<>'' THEN EXCLUDED.booking_ref ELSE chats.booking_ref END`,
      [opts.sessionId.slice(0, 60), opts.lang, transcript, bookingRef]
    );
  } catch (e) { console.error("[chat log]", e); }

  return { reply: reply || (opts.lang === "ar" ? "كيف أستطيع مساعدتك؟" : "How can I help?"), actions };
}
