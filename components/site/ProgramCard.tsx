import Link from "next/link";
import { pick, money, fmtRange, type Lang } from "@/lib/i18n";
import { unitPrice, type Program } from "@/lib/data";
import type { T } from "@/lib/content";
import { Arrow } from "../icons";

export default function ProgramCard({ p, lang, t, h }: { p: Program; lang: Lang; t: T; h: (s: string) => string }) {
  const s = p.sessions.find((x) => x.status === "open") || p.sessions[0];
  const pr = unitPrice(p, s);
  return (
    <Link href={h("/programs/" + p.slug)} className="pcard" data-reveal>
      <div className="pcard__img">
        <img src={p.image || "/img/comb-01.jpg"} alt={pick(p, "title", lang)} loading="lazy" />
        <span className="pill">{pick(p, "duration", lang)}</span>
      </div>
      <div className="pcard__body">
        <h3>{pick(p, "title", lang)}</h3>
        <p>{pick(p, "summary", lang)}</p>
        {s && <p style={{ color: "var(--honey)", fontSize: 14 }}>{fmtRange(s.start_date, s.end_date, lang)}</p>}
        <div className="pcard__foot">
          {p.booking_mode === "book" && pr.unit != null ? (
            <span><span className="muted" style={{ fontSize: 13 }}>{t("global.price.from")} </span><b style={{ fontFamily: "var(--f-display)", fontSize: 24, fontWeight: 500 }}>{money(pr.unit, lang)}</b></span>
          ) : (
            <span className="muted" style={{ fontSize: 14 }}>{p.booking_mode === "request" ? t("global.cta.brochure") : t("global.cta.enquire")}</span>
          )}
          <span className="link-arrow">{t("global.cta.discover")} <Arrow /></span>
        </div>
      </div>
    </Link>
  );
}
