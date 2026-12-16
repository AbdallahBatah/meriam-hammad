"use client";
import { useTransition } from "react";

export default function StatusSelect<T extends string | number>({ id, value, options, action }: { id: T; value: string; options: string[]; action: (id: T, status: string) => Promise<void> }) {
  const [pending, start] = useTransition();
  return (
    <span className="inline-form">
      <select defaultValue={value} disabled={pending} className={"tag tag--" + value} style={{ border: 0, cursor: "pointer" }}
        onChange={(e) => { const v = e.target.value; e.target.className = "tag tag--" + v; start(() => action(id, v)); }}>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </span>
  );
}
