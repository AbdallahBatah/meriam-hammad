"use client";
import { createContext, useContext, type ReactNode } from "react";
import { WhatsApp } from "../icons";
import { track } from "@/lib/track";

type Wa = { number: string; label: string; message: string };
const Ctx = createContext<Wa>({ number: "", label: "WhatsApp", message: "" });

/** Shares the WhatsApp number and default wording with every WhatsApp button on the page. */
export function WaProvider({ value, children }: { value: Wa; children: ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

/** WhatsApp call-to-action shown next to each form / booking button. */
export default function WaButton({ topic, label, source, className = "", style }: { topic?: string; label?: string; source?: string; className?: string; style?: React.CSSProperties }) {
  const wa = useContext(Ctx);
  if (!wa.number) return null;
  const text = topic ? `${wa.message} ${topic}` : wa.message;
  const href = `https://wa.me/${wa.number.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
  return (
    <a className={`btn btn--wa ${className}`} style={style} href={href} target="_blank" rel="noopener" onClick={() => track("whatsapp", { source: source || "cta", content_name: topic })}>
      <WhatsApp width={18} height={18} /> {label || wa.label}
    </a>
  );
}
