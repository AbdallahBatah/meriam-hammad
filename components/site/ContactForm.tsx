"use client";
import { useState } from "react";
import { Arrow } from "../icons";

export default function ContactForm({ L, topics, initialTopic, program, lang }: {
  L: Record<string, string>; topics: [string, string][]; initialTopic?: string; program?: string; lang: "en" | "ar";
}) {
  const [state, setState] = useState<"idle" | "busy" | "ok" | "err">("idle");
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    if (fd.get("website")) return;
    setState("busy");
    const data = Object.fromEntries(fd.entries());
    const r = await fetch("/api/leads", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...data, lang, program_slug: program || "" }) }).catch(() => null);
    const j = r ? await r.json().catch(() => ({})) : {};
    setState(j.ok ? "ok" : "err");
    if (j.ok) (e.target as HTMLFormElement).reset();
  };
  if (state === "ok") return <div className="notice notice--ok" role="status" style={{ fontSize: 18, padding: 28 }}>{L.sent}</div>;
  return (
    <form className="form" onSubmit={submit}>
      <div className="field"><label htmlFor="c-type">{L.topic}</label>
        <select id="c-type" name="type" defaultValue={topics.some(([v]) => v === initialTopic) ? initialTopic : "contact"}>
          {topics.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </div>
      <div className="row">
        <div className="field"><label htmlFor="c-name">{L.name} *</label><input id="c-name" name="name" required autoComplete="name" /></div>
        <div className="field"><label htmlFor="c-phone">{L.phone}</label><input id="c-phone" name="phone" type="tel" dir="ltr" autoComplete="tel" /></div>
      </div>
      <div className="row">
        <div className="field"><label htmlFor="c-email">{L.email} *</label><input id="c-email" name="email" type="email" required dir="ltr" autoComplete="email" /></div>
        <div className="field"><label htmlFor="c-org">{L.org}</label><input id="c-org" name="organisation" /></div>
      </div>
      <div className="field"><label htmlFor="c-msg">{L.message} *</label><textarea id="c-msg" name="message" required rows={5} /></div>
      <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden />
      {state === "err" && <div className="notice notice--err" role="alert">{L.err}</div>}
      <div><button className="btn btn--honey" disabled={state === "busy"}>{state === "busy" ? "…" : L.send} <Arrow /></button></div>
    </form>
  );
}
