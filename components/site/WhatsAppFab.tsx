"use client";
import { WhatsApp } from "../icons";
import { track } from "@/lib/track";

/** Floating WhatsApp button on every page (opposite side to the AI chat button). */
export default function WhatsAppFab({ number, label, message }: { number: string; label: string; message: string }) {
  if (!number) return null;
  const href = `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
  return (
    <a className="wa-fab" href={href} target="_blank" rel="noopener" aria-label={label} title={label} onClick={() => track("whatsapp", { source: "floating-button" })}>
      <WhatsApp width={26} height={26} />
      <span className="wa-fab__tip">{label}</span>
    </a>
  );
}
