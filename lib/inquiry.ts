import "server-only";
import type { T } from "./content";
import type { Lang } from "./i18n";
import { pick } from "./i18n";
import type { Program } from "./data";

/** Labels for the inquiry form */
export function inquiryLabels(t: T, lang: Lang) {
  return {
    name: t("inquiry.name"), phone: t("inquiry.phone"), email: t("inquiry.email"), interest: t("inquiry.interest"),
    date: t("inquiry.date"), group: t("inquiry.group"), message: t("inquiry.message"), submit: t("inquiry.submit"),
    note: t("inquiry.note"), doneTitle: t("inquiry.done.title"), doneText: t("inquiry.done.text"), doneButton: t("inquiry.done.button"),
    org: t("contact.form.org"),
    err: lang === "ar" ? "تعذّر الإرسال. تأكد من البيانات وحاول مجددًا." : "We couldn't send that. Please check your details and try again.",
    errEmail: lang === "ar" ? "البريد الإلكتروني غير صحيح." : "Please check your email address.",
  };
}

const TYPE: Record<string, string> = { training: "training", school: "school", tasting: "tasting", workshop: "workshop", event: "event" };
export function programOptions(programs: Program[], lang: Lang, t: T) {
  return [
    ...programs.map((p) => ({ value: "p:" + p.slug, label: pick(p, "title", lang), type: p.slug.includes("relocation") ? "relocation" : TYPE[p.category] || "contact" })),
    { value: "other", label: t("inquiry.other"), type: "contact" },
  ];
}

/** Topic list for the contact page: general, bookings, hosting, gifts, research and membership. */
export function contactOptions(t: T) {
  const o = (value: string, key: string, type: string) => ({ value, label: t(key), type });
  return [
    o("general", "contact.topic.general", "contact"),
    o("course", "contact.topic.course", "training"),
    o("school", "contact.topic.schoolbooking", "school"),
    o("workshop", "contact.topic.workshop", "workshop"),
    o("corporate", "contact.topic.corporate", "event"),
    o("hosting", "contact.topic.hosting", "hosting"),
    o("gift", "contact.topic.gift", "gift"),
    o("research", "contact.topic.research", "research"),
    o("membership", "contact.topic.membership", "membership"),
    o("nature-credit", "npc.title", "membership"),
  ];
}
