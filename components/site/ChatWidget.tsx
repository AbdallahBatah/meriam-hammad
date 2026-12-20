"use client";
import { useEffect, useRef, useState } from "react";
import { Chat, Send, WhatsApp } from "../icons";

type Msg = { role: "user" | "model"; text: string; actions?: { label: string; href: string }[] };
type L = { title: string; subtitle: string; welcome: string; placeholder: string; s1: string; s2: string; s3: string; human: string; tip: string };

const linkify = (s: string) => {
  const parts = s.split(/(https?:\/\/[^\s)]+|\/(?:ar\/)?book[^\s)]*)/g);
  return parts.map((p, i) =>
    /^(https?:\/\/|\/)/.test(p) ? <a key={i} href={p} target={p.startsWith("http") ? "_blank" : undefined} rel="noopener">{p.replace(/^https?:\/\//, "").slice(0, 48)}</a> : <span key={i}>{p}</span>
  );
};

export default function ChatWidget({ lang, L, whatsapp }: { lang: "en" | "ar"; L: L; whatsapp: string }) {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [sid, setSid] = useState("");
  const body = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem("swarm-chat-" + lang);
      if (saved) setMsgs(JSON.parse(saved));
      let id = sessionStorage.getItem("swarm-chat-id");
      if (!id) { id = Math.random().toString(36).slice(2) + Date.now().toString(36); sessionStorage.setItem("swarm-chat-id", id); }
      setSid(id);
    } catch { setSid(Math.random().toString(36).slice(2)); }
    const o = () => setOpen(true);
    const c = (e: MouseEvent) => { if ((e.target as HTMLElement).closest("[data-open-chat]")) setOpen(true); };
    window.addEventListener("swarm:chat", o);
    document.addEventListener("click", c);
    return () => { window.removeEventListener("swarm:chat", o); document.removeEventListener("click", c); };
  }, [lang]);
  useEffect(() => {
    try { sessionStorage.setItem("swarm-chat-" + lang, JSON.stringify(msgs.slice(-30))); } catch {}
    body.current?.scrollTo({ top: body.current.scrollHeight, behavior: "smooth" });
  }, [msgs, busy, lang]);

  const send = async (text: string) => {
    const t = text.trim();
    if (!t || busy) return;
    const next = [...msgs, { role: "user" as const, text: t }];
    setMsgs(next); setInput(""); setBusy(true);
    try {
      const r = await fetch("/api/chat", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ sessionId: sid, lang, page: location.pathname, messages: next.slice(-16).map(({ role, text }) => ({ role, text })) }),
      });
      const j = await r.json();
      setMsgs([...next, { role: "model", text: j.reply || "…", actions: j.actions }]);
    } catch {
      setMsgs([...next, { role: "model", text: lang === "ar" ? "تعذّر الاتصال الآن. يمكنك مراسلتنا عبر واتساب." : "I couldn't connect just now. You can reach us on WhatsApp.", actions: [{ label: "WhatsApp", href: `https://wa.me/${whatsapp}` }] }]);
    } finally { setBusy(false); }
  };

  if (!open)
    return (
      <>
        {msgs.length === 0 && <div className="chat-fab__tip" aria-hidden>{L.tip}</div>}
        <button className="chat-fab" aria-label={L.title} onClick={() => setOpen(true)} data-magnetic data-wa={whatsapp}><Chat /></button>
      </>
    );

  return (
    <div className="chat" data-lenis-prevent role="dialog" aria-label={L.title}>
      <div className="chat__head">
        <div className="chat__avatar"><img src="/brand/mark-cream.svg" alt="" /></div>
        <div><strong>{L.title}</strong><small>{L.subtitle}</small></div>
        <button className="chat__close" onClick={() => setOpen(false)} aria-label="Close">×</button>
      </div>
      <div className="chat__body" ref={body}>
        <div className="msg msg--bot">{L.welcome}</div>
        {msgs.map((m, i) => (
          <div key={i} className={"msg " + (m.role === "user" ? "msg--me" : "msg--bot")}>
            {m.role === "model" ? linkify(m.text) : m.text}
            {m.actions?.length ? (
              <div className="msg__actions">{m.actions.map((a) => <a key={a.href} href={a.href} target={a.href.startsWith("http") ? "_blank" : undefined} rel="noopener">{a.label}</a>)}</div>
            ) : null}
          </div>
        ))}
        {busy && <div className="msg msg--bot typing" aria-label="typing"><i /><i /><i /></div>}
      </div>
      {msgs.length === 0 && (
        <div className="chat__sugg">{[L.s1, L.s2, L.s3].map((s) => <button key={s} onClick={() => send(s)}>{s}</button>)}</div>
      )}
      <form className="chat__form" onSubmit={(e) => { e.preventDefault(); send(input); }}>
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder={L.placeholder} aria-label={L.placeholder} maxLength={800} />
        <button type="submit" aria-label="Send" disabled={busy}><Send /></button>
      </form>
      <div className="chat__foot">
        <span>Gemini · The Swarm</span>
        <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener" style={{ display: "inline-flex", gap: 6, alignItems: "center" }}><WhatsApp width={14} /> {L.human}</a>
      </div>
    </div>
  );
}
