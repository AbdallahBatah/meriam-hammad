export const LANGS = ["en", "ar"] as const;
export type Lang = (typeof LANGS)[number];
export const isLang = (v: string): v is Lang => (LANGS as readonly string[]).includes(v);
export const dirOf = (l: Lang) => (l === "ar" ? "rtl" : "ltr");

/** Build a public URL for a language. English lives at the root, Arabic under /ar. */
export function href(lang: Lang, path = "/") {
  const p = path.startsWith("/") ? path : "/" + path;
  if (lang === "en") return p;
  return p === "/" ? "/ar" : "/ar" + p;
}

/** Strip the language prefix from a pathname: "/ar/training" -> "/training" */
export function basePath(pathname: string) {
  if (pathname === "/ar") return "/";
  if (pathname.startsWith("/ar/")) return pathname.slice(3);
  if (pathname === "/en") return "/";
  if (pathname.startsWith("/en/")) return pathname.slice(3);
  return pathname || "/";
}

export const pick = (row: Record<string, any> | undefined | null, field: string, lang: Lang): string => {
  if (!row) return "";
  const v = row[`${field}_${lang}`];
  if (v !== undefined && v !== null && String(v).trim() !== "") return String(v);
  return String(row[`${field}_en`] ?? "");
};

const MONTHS = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  ar: ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"],
};
export function fmtDate(iso: string, lang: Lang, withYear = true) {
  if (!iso) return "";
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  if (!y || !m || !d) return iso;
  return `${d} ${MONTHS[lang][m - 1]}${withYear ? " " + y : ""}`;
}
export function fmtRange(a: string, b: string, lang: Lang) {
  if (!b) return fmtDate(a, lang);
  const sameYear = a.slice(0, 4) === b.slice(0, 4);
  return `${fmtDate(a, lang, !sameYear)} – ${fmtDate(b, lang)}`;
}
export function money(n: number | null | undefined, lang: Lang, cur = "AED") {
  if (n === null || n === undefined || isNaN(Number(n))) return "";
  const v = Number(n).toLocaleString("en-US", { maximumFractionDigits: 2 });
  return lang === "ar" ? `${v} ${cur === "AED" ? "درهم" : cur}` : `${cur} ${v}`;
}
