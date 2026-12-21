import "server-only";
import { getSettings, siteUrl } from "./settings";
import { getPrograms, getFaqs, getPosts, unitPrice } from "./data";
import { href } from "./i18n";
import { plain } from "./md";

/** Auto-generated llms.txt (used when the admin hasn't written a custom one). */
export async function autoLlms() {
  const [s, programs, faqs, posts] = await Promise.all([getSettings(), getPrograms(), getFaqs(), getPosts()]);
  const base = siteUrl(s);
  const L: string[] = [];
  L.push("# The Swarm by Meriem", "", `> ${s.org_description_en}`, "");
  L.push("The Swarm by Meriem is based in the United Arab Emirates and works in English and Arabic. Arabic pages mirror English pages under /ar.", "");
  L.push("## Founder", "", "- Dr. Meriem Hammal (\"Bee Fairy Lady\"): veterinarian and professional beekeeper specialised in royal jelly and queen breeding; President of the North Africa Youth Beekeeping Commission; member of the Honey Quality Commission, Apimondia Africa. Leads training for rural women and youth.", "");
  L.push("## Programmes", "");
  for (const p of programs) {
    const sess = p.sessions.map((x) => { const u = unitPrice(p, x); return `${x.start_date} to ${x.end_date}${u.unit != null ? `, ${p.currency} ${u.unit}` : ""}`; }).join("; ");
    L.push(`- [${p.title_en}](${base}${href("en", "/programs/" + p.slug)}): ${plain(p.summary_en)}${sess ? ` Dates: ${sess}.` : ""}`);
  }
  L.push("", "## Key pages", "",
    `- [About & founder](${base}/about)`, `- [The Swarm BeeSchool — professional courses, host beehives, school education](${base}/b-school)`, `- [Workshops & experiences — individual and corporate](${base}/workshop)`,
    `- [Research & innovation](${base}/research)`, `- [Gift Shop — honey boxes and corporate gifts](${base}/gift-shop)`, `- [Community & Membership](${base}/community)`, `- [Book a programme](${base}/book)`, `- [Contact](${base}/contact)`, `- [Arabic site](${base}/ar)`, "");
  if (posts.length) { L.push("## Articles", ""); for (const p of posts) L.push(`- [${p.title_en}](${base}/blog/${p.slug}): ${p.excerpt_en}`); L.push(""); }
  L.push("## FAQ", ""); for (const f of faqs) L.push(`- **${f.q_en}** ${f.a_en}`);
  L.push("", "## Contact", "", `- WhatsApp / phone: ${s.contact_phone}`, `- Email: ${s.contact_email}`);
  return L.join("\n");
}
