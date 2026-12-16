"use client";
/** Submit button that asks for confirmation (uses the native confirm dialog). */
export default function ConfirmButton({ children, msg = "Are you sure? This can't be undone.", className = "a-btn a-btn--danger a-btn--sm" }: { children: React.ReactNode; msg?: string; className?: string }) {
  return <button className={className} onClick={(e) => { if (!confirm(msg)) e.preventDefault(); }}>{children}</button>;
}
