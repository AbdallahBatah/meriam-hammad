import type { Metadata } from "next";
import { getT } from "@/lib/content";
import { buildMeta } from "@/lib/seo";
import { href, pick, fmtRange, type Lang } from "@/lib/i18n";
import { getPrograms, unitPrice } from "@/lib/data";
import PageHero from "@/components/site/PageHero";
import BookingForm from "@/components/site/BookingForm";

type P = { params: Promise<{ lang: Lang }>; searchParams: Promise<{ program?: string; session?: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { const { lang } = await params; return buildMeta(lang, "/book"); }

export default async function Book({ params, searchParams }: P) {
  const { lang } = await params;
  const sp = await searchParams;
  const t = await getT(lang);
  const h = (p: string) => href(lang, p);
  const programs = (await getPrograms()).filter((p) => p.booking_mode !== "enquire");
  const ar = lang === "ar";
  const L: Record<string, string> = {
    choose: t("book.choose"), session: t("book.session"), details: t("book.step.details"), name: t("contact.form.name"), phone: t("contact.form.phone"),
    email: t("contact.form.email"), participants: t("book.participants"), preferred: t("book.preferred"), school: t("book.school"), grade: t("book.grade"),
    students: t("book.students"), eventtype: t("book.eventtype"), location: t("book.location"), guests: t("book.guests"), notes: t("book.notes"),
    total: t("book.total"), submit: t("book.submit"), submitEnquiry: t("book.submitEnquiry"), consent: t("book.consent"),
    left: t("global.seats.left"), full: t("global.seats.full"), onRequest: ar ? "السعر عند الطلب" : "Price on request",
    eventTypes: ar ? "عيد ميلاد|نشاط مسؤولية مجتمعية|يوم للفريق|ورشة عمل|أخرى" : "Birthday|CSR activity|Team day|Workshop|Other",
    err_generic: ar ? "حدث خطأ، حاول مرة أخرى أو راسلنا عبر واتساب." : "Something went wrong. Please try again or message us on WhatsApp.",
    err_missing_contact: ar ? "يرجى إدخال الاسم ووسيلة تواصل." : "Please add your name and a way to reach you.",
    err_invalid_email: ar ? "البريد الإلكتروني غير صحيح." : "Please check your email address.",
    err_not_enough_seats: ar ? "لا توجد مقاعد كافية في هذا الموعد." : "Not enough seats left on this date.",
    err_session_closed: ar ? "هذا الموعد مغلق للحجز." : "This date is closed for booking.",
    err_no_open_session: ar ? "لا توجد مواعيد متاحة حاليًا." : "There are no open dates right now.",
    err_rate: ar ? "طلبات كثيرة، حاول بعد قليل." : "Too many attempts, please try again shortly.",
  };
  return (
    <>
      <PageHero label={t("book.hero.label")} title={t("book.hero.title")} crumbs={[{ href: h("/"), label: t("global.brand") }, { href: h("/book"), label: t("book.hero.label") }]} />
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container" style={{ maxWidth: 980 }} data-bee-stop="right">
          <div className="panel">
            <BookingForm lang={lang} L={L} thanksBase={h("/book/thanks")} initial={{ program: sp.program, session: sp.session }}
              programs={programs.map((p) => ({
                slug: p.slug, title: pick(p, "title", lang), mode: p.booking_mode, category: p.category, currency: p.currency,
                unit: unitPrice(p, p.sessions.find((s) => s.status === "open")).unit,
                sessions: p.sessions.map((s) => ({ id: s.id, label: pick(s, "label", lang), range: fmtRange(s.start_date, s.end_date, lang), left: s.left, unit: unitPrice(p, s).unit, base: unitPrice(p, s).base, open: s.status === "open" })),
              }))} />
          </div>
        </div>
      </section>
    </>
  );
}
