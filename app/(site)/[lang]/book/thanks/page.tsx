import Link from "next/link";
import type { Metadata } from "next";
import { getT } from "@/lib/content";
import { getSettings } from "@/lib/settings";
import { one } from "@/lib/db";
import { href, money, type Lang } from "@/lib/i18n";
import { WhatsApp } from "@/components/icons";

type P = { params: Promise<{ lang: Lang }>; searchParams: Promise<{ ref?: string }> };
export const metadata: Metadata = { robots: { index: false } };

export default async function Thanks({ params, searchParams }: P) {
  const { lang } = await params;
  const { ref } = await searchParams;
  const [t, s] = await Promise.all([getT(lang), getSettings()]);
  const b = ref ? await one("SELECT ref, program_title, session_label, amount, currency, participants FROM bookings WHERE ref=$1", [String(ref).slice(0, 20)]) : undefined;
  const bank: Array<[string, string]> = [
    [lang === "ar" ? "البنك" : "Bank", s.bank_name], [lang === "ar" ? "اسم الحساب" : "Account name", s.bank_account_name],
    ["IBAN", s.bank_iban], ["SWIFT", s.bank_swift],
  ].filter(([, v]) => v) as Array<[string, string]>;
  return (
    <section className="phero" style={{ minHeight: "90vh" }}>
      <div className="container" style={{ maxWidth: 860 }} data-bee-stop="center">
        <span className="eyebrow">{t("book.hero.label")}</span>
        <h1 className="display d-xl" style={{ margin: "20px 0" }}>{t("book.thanks.title")}</h1>
        <p className="lead">{t("book.thanks.text")}</p>
        {b && (
          <div className="panel" style={{ marginTop: 40 }}>
            <dl className="kv">
              <div><dt>{t("book.thanks.ref")}</dt><dd style={{ fontFamily: "var(--f-mono)", color: "var(--honey-2)", fontSize: 18 }}>{b.ref}</dd></div>
              <div><dt>{t("book.step.programme")}</dt><dd>{b.program_title}{b.session_label ? ` · ${b.session_label}` : ""}</dd></div>
              {b.amount != null && <div><dt>{t("book.total")}</dt><dd>{money(Number(b.amount), lang, b.currency)}</dd></div>}
            </dl>
            {b.amount != null && (
              <>
                <h2 className="display d-s" style={{ margin: "10px 0" }}>{t("book.pay.title")}</h2>
                <p className="muted">{lang === "ar" ? s.payment_note_ar : s.payment_note_en}</p>
                {bank.length > 0 && <dl className="kv">{bank.map(([k, v]) => <div key={k}><dt>{k}</dt><dd dir="ltr">{v}</dd></div>)}</dl>}
              </>
            )}
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 10 }}>
              <a className="btn btn--honey" target="_blank" rel="noopener" href={`https://wa.me/${s.whatsapp}?text=${encodeURIComponent((lang === "ar" ? "مرحبًا، رقم حجزي " : "Hello, my booking reference is ") + b.ref)}`}><WhatsApp width={18} /> {t("global.cta.whatsapp")}</a>
              <Link className="btn" href={href(lang, "/")}>{t("global.brand")}</Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
