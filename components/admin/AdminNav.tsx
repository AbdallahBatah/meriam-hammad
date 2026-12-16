"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

type Item = { h?: string; href?: string; label?: string; badge?: number };
export default function AdminNav({ items }: { items: Item[] }) {
  const p = usePathname();
  return (
    <nav className="a-nav">
      {items.map((i, k) =>
        i.h ? <h6 key={k}>{i.h}</h6> : (
          <Link key={k} href={i.href!} className={(i.href === "/admin" ? p === "/admin" : p.startsWith(i.href!)) ? "on" : ""}>
            {i.label}{i.badge ? <span className="badge">{i.badge}</span> : null}
          </Link>
        )
      )}
    </nav>
  );
}
