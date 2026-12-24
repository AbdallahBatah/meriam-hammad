"use client";
import WaButton from "./WaButton";
import { useEffect, useRef, useState } from "react";
import { Arrow, WhatsApp } from "../icons";
import { track, rememberVisitor, recallVisitor } from "@/lib/track";

export type InquiryOption = { value: string; label: string; type: string };

/**
 * Short form → lead saved in the admin panel → WhatsApp opens with the details pre-filled.
 * Returning visitors get their name, phone and email filled in automatically.
 */
export default function InquiryForm({ lang, L, options, initial, whatsapp, source, showDate = true, showGroup = true, showOrg = false }: {
  lang: "en" | "ar";
  L: Record<string, string>;
  options: InquiryOption[];
  initial?: string;
  whatsapp: string;
  source: string;
  showDate?: boolean;
  showGroup?: boolean;
  showOrg?: boolean;
}) {
  const form = useRef<HTMLFormElement>(null);
  const [state, setState] = useState<"idle" | "busy" | "done" | "err">("idle");
  const [wa, setWa] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    const v = recallVisitor();
    const f = form.current;
    if (!f) return;
    (["name", "phone", "email"] as const).forEach((k) => {
      const el = f.elements.namedItem(k) as HTMLInputElement | null;
      if (el && !el.value && v[k]) el.value = v[k]!;
    });
  }, []);

  // Links marked data-pick="<option value>" (e.g. experience cards) preselect that option here.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.("[data-pick]") as HTMLElement | null;
      const sel = form.current?.elements.namedItem("interest") as HTMLSelectElement | null;
      if (a && sel && options.some((o) => o.value === a.dataset.pick)) sel.value = a.dataset.pick!;
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [options]);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    if (fd.get("website")) return;
    const g = (k: string) => String(fd.get(k) || "").trim();
    const opt = options.find((o) => o.value === g("interest")) || options[0];
    const name = g("name"), phone = g("phone"), email = g("email");
    const details = [
      g("date") && `${lang === "ar" ? "التاريخ المفضّل" : "Preferred date"}: ${g("date")}`,
      g("group") && `${lang === "ar" ? "عدد المشاركين" : "Group size"}: ${g("group")}`,
      g("organisation") && `${lang === "ar" ? "الجهة" : "Organisation"}: ${g("organisation")}`,
      g("message"),
    ].filter(Boolean).join("\n");
    setState("busy"); setErr("");
    try {
      const r = await fetch("/api/leads", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ type: opt?.type || "contact", name, phone, email, organisation: g("organisation"), subject: opt?.label || "", message: details, program_slug: opt?.value.startsWith("p:") ? opt.value.slice(2) : "", source, lang }),
      });
      const j = await r.json().catch(() => ({}));
      if (!j.ok) { setErr(j.error === "invalid_email" ? L.errEmail : L.err); setState("err"); return; }
      rememberVisitor({ name, phone, email });
      track("lead", { content_name: opt?.label, source });
      const text = (lang === "ar"
        ? `مرحبًا ذا سوارم، أنا ${name}.\nأنا مهتم بـ: ${opt?.label}`
        : `Hello The Swarm, I'm ${name}.\nI'm interested in: ${opt?.label}`) + (details ? `\n${details}` : "") + `\n(${lang === "ar" ? "طلب رقم" : "Ref"} L-${j.id})`;
      const url = `https://wa.me/${whatsapp}?text=${encodeURIComponent(text)}`;
      setWa(url); setState("done");
      track("whatsapp", { content_name: opt?.label, source });
      window.open(url, "_blank", "noopener");
    } catch { setErr(L.err); setState("err"); }
  };

  if (state === "done")
    return (
      <div className="inq-done" role="status">
        <span className="inq-done__icon"><WhatsApp /></span>
        <h3>{L.doneTitle}</h3>
        <p>{L.doneText}</p>
        <a className="btn btn--honey" href={wa} target="_blank" rel="noopener"><WhatsApp width={18} /> {L.doneButton}</a>
      </div>
    );

  return (
    <form className="form" onSubmit={submit} ref={form}>
      <div className="row">
        <div className="field"><label htmlFor={`${source}-name`}>{L.name} *</label><input id={`${source}-name`} name="name" required autoComplete="name" /></div>
        <div className="field"><label htmlFor={`${source}-phone`}>{L.phone} *</label><input id={`${source}-phone`} name="phone" type="tel" required autoComplete="tel" dir="ltr" /></div>
      </div>
      <div className="row">
        <div className="field"><label htmlFor={`${source}-email`}>{L.email} *</label><input id={`${source}-email`} name="email" type="email" required autoComplete="email" dir="ltr" /></div>
        <div className="field"><label htmlFor={`${source}-interest`}>{L.interest}</label>
          <select id={`${source}-interest`} name="interest" defaultValue={initial && options.some((o) => o.value === initial) ? initial : options[0]?.value}>
            {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>
      </div>
      {(showDate || showGroup) && (
        <div className="row">
          {showDate && <div className="field"><label htmlFor={`${source}-date`}>{L.date}</label><input id={`${source}-date`} name="date" type="date" /></div>}
          {showGroup && <div className="field"><label htmlFor={`${source}-group`}>{L.group}</label><input id={`${source}-group`} name="group" type="number" min={1} inputMode="numeric" /></div>}
        </div>
      )}
      {showOrg && <div className="field"><label htmlFor={`${source}-org`}>{L.org}</label><input id={`${source}-org`} name="organisation" /></div>}
      <div className="field"><label htmlFor={`${source}-msg`}>{L.message}</label><textarea id={`${source}-msg`} name="message" rows={3} /></div>
      <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden />
      {state === "err" && <div className="notice notice--err" role="alert">{err}</div>}
      <div className="inq-foot">
        <button className="btn btn--honey" type="submit" disabled={state === "busy"}><WhatsApp width={18} /> {state === "busy" ? "…" : L.submit} <Arrow /></button>
        <WaButton source={`${source}-direct`} label={lang === "ar" ? "أو راسلنا مباشرة على واتساب" : "Or message us on WhatsApp"} className="btn--ghost-wa" />
        <p className="muted inq-note">{L.note}</p>
      </div>
    </form>
  );
}
