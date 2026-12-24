"use client";
import WaButton from "./WaButton";
import { useMemo, useState } from "react";
import { Arrow } from "../icons";
import { track, rememberVisitor } from "@/lib/track";

export type BookProg = {
  slug: string; title: string; mode: "book" | "request" | "enquire"; category: string; currency: string;
  sessions: { id: number; label: string; range: string; left: number; unit: number | null; base: number | null; open: boolean }[];
  unit: number | null;
};

export default function BookingForm({ lang, programs, initial, L, thanksBase }: {
  lang: "en" | "ar"; programs: BookProg[]; initial: { program?: string; session?: string }; L: Record<string, string>; thanksBase: string;
}) {
  const [slug, setSlug] = useState(initial.program && programs.some((p) => p.slug === initial.program) ? initial.program : programs[0]?.slug);
  const prog = programs.find((p) => p.slug === slug)!;
  const [sid, setSid] = useState<number | null>(() => {
    const p = programs.find((x) => x.slug === slug);
    const want = Number(initial.session);
    return p?.sessions.find((s) => s.id === want && s.open)?.id ?? p?.sessions.find((s) => s.open)?.id ?? null;
  });
  const [n, setN] = useState(1);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const session = prog?.sessions.find((s) => s.id === sid) || null;
  const unit = session?.unit ?? prog?.unit ?? null;
  const total = prog?.mode === "book" && unit != null ? unit * n : null;
  const fmt = (v: number) => (lang === "ar" ? `${v.toLocaleString("en-US")} درهم` : `${prog.currency} ${v.toLocaleString("en-US")}`);
  const isSchool = prog?.category === "school";
  const isEvent = prog?.category === "event" || prog?.category === "workshop";

  const pickProgram = (s: string) => {
    setSlug(s);
    const p = programs.find((x) => x.slug === s);
    setSid(p?.sessions.find((x) => x.open)?.id ?? null);
    setErr("");
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErr("");
    const fd = new FormData(e.currentTarget);
    if (fd.get("website")) return; // honeypot
    const data: Record<string, unknown> = Object.fromEntries(fd.entries());
    data.program_slug = slug; data.session_id = sid; data.participants = n; data.lang = lang;
    setBusy(true);
    try {
      const r = await fetch("/api/bookings", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(data) });
      const j = await r.json();
      if (!j.ok) { setErr(L["err_" + j.error] || L.err_generic); setBusy(false); return; }
      rememberVisitor({ name: String(data.name || ""), phone: String(data.phone || ""), email: String(data.email || "") });
      track("booking", { program: slug, participants: n, ref: j.ref });
      location.href = `${thanksBase}?ref=${encodeURIComponent(j.ref)}`;
    } catch { setErr(L.err_generic); setBusy(false); }
  };

  const steps = useMemo(() => [true, !!slug, false], [slug]);
  if (!prog) return null;

  return (
    <form className="form" onSubmit={submit}>
      <div className="steps" aria-hidden>{steps.map((on, i) => <span key={i} className={on ? "on" : ""} />)}</div>
      <fieldset style={{ border: 0, padding: 0, margin: 0 }} className="form">
        <legend className="eyebrow" style={{ marginBottom: 14 }}>{L.choose}</legend>
        <div className="choice-grid">
          {programs.map((p) => (
            <label className="choice" key={p.slug}>
              <input type="radio" name="program" value={p.slug} checked={slug === p.slug} onChange={() => pickProgram(p.slug)} />
              <strong>{p.title}</strong>
              <small>{p.mode === "book" && p.unit != null ? fmt(p.unit) : L.onRequest}</small>
            </label>
          ))}
        </div>
      </fieldset>

      {prog.mode === "book" && prog.sessions.length > 0 && (
        <div className="field">
          <label>{L.session}</label>
          <div className="choice-grid">
            {prog.sessions.map((s) => (
              <label className="choice" key={s.id} style={!s.open || s.left <= 0 ? { opacity: 0.45, pointerEvents: "none" } : undefined}>
                <input type="radio" name="session" checked={sid === s.id} onChange={() => setSid(s.id)} disabled={!s.open || s.left <= 0} />
                <strong>{s.label}</strong>
                <small>{s.range}{s.left > 0 && s.open ? "" : ` · ${L.full}`}</small>
              </label>
            ))}
          </div>
        </div>
      )}

      <span className="eyebrow" style={{ marginTop: 12 }}>{L.details}</span>
      <div className="row">
        <div className="field"><label htmlFor="b-name">{L.name} *</label><input id="b-name" name="name" required autoComplete="name" /></div>
        <div className="field"><label htmlFor="b-phone">{L.phone} *</label><input id="b-phone" name="phone" required type="tel" autoComplete="tel" dir="ltr" /></div>
      </div>
      <div className="row">
        <div className="field"><label htmlFor="b-email">{L.email} *</label><input id="b-email" name="email" required type="email" autoComplete="email" dir="ltr" /></div>
        {prog.mode === "book" ? (
          <div className="field"><label htmlFor="b-n">{L.participants}</label>
            <input id="b-n" type="number" min={1} max={Math.max(1, session?.left ?? 20)} value={n} onChange={(e) => setN(Math.max(1, Number(e.target.value) || 1))} />
          </div>
        ) : (
          <div className="field"><label htmlFor="b-date">{L.preferred}</label><input id="b-date" name="preferred_date" type="date" /></div>
        )}
      </div>
      {isSchool && (
        <div className="row">
          <div className="field"><label htmlFor="b-school">{L.school} *</label><input id="b-school" name="school_name" required /></div>
          <div className="row" style={{ gap: 12 }}>
            <div className="field"><label htmlFor="b-grade">{L.grade}</label><input id="b-grade" name="grade" /></div>
            <div className="field"><label htmlFor="b-students">{L.students}</label><input id="b-students" name="students" type="number" min={1} /></div>
          </div>
        </div>
      )}
      {isEvent && (
        <div className="row">
          <div className="field"><label htmlFor="b-type">{L.eventtype}</label>
            <select id="b-type" name="event_type" defaultValue="">
              <option value="" disabled>—</option>
              {L.eventTypes.split("|").map((x) => <option key={x}>{x}</option>)}
            </select>
          </div>
          <div className="row" style={{ gap: 12 }}>
            <div className="field"><label htmlFor="b-loc">{L.location}</label><input id="b-loc" name="event_location" /></div>
            <div className="field"><label htmlFor="b-guests">{L.guests}</label><input id="b-guests" name="guests" type="number" min={1} /></div>
          </div>
        </div>
      )}
      <div className="field"><label htmlFor="b-notes">{L.notes}</label><textarea id="b-notes" name="notes" rows={4} /></div>
      <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden />
      {total != null && (
        <div className="total"><span>{L.total} · {n} × {fmt(unit!)}</span><b>{fmt(total)}</b></div>
      )}
      <label className="check"><input type="checkbox" required /> {L.consent}</label>
      {err && <div className="notice notice--err" role="alert">{err}</div>}
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}><button className="btn btn--honey" type="submit" disabled={busy}>{busy ? "…" : prog.mode === "book" ? L.submit : L.submitEnquiry} <Arrow /></button><WaButton source="booking-form" topic={prog?.title} /></div>
    </form>
  );
}
