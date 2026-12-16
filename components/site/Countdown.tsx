"use client";
import { useEffect, useState } from "react";

export default function Countdown({ to, labels }: { to: string; labels: [string, string, string, string] }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => { setNow(Date.now()); const i = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(i); }, []);
  const target = new Date(to + "T08:00:00+04:00").getTime();
  const diff = Math.max(0, target - (now ?? target));
  const d = Math.floor(diff / 864e5), h = Math.floor((diff / 36e5) % 24), m = Math.floor((diff / 6e4) % 60), s = Math.floor((diff / 1e3) % 60);
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <div className="countdown" dir="ltr" data-to={to} suppressHydrationWarning>
      {[d, h, m, s].map((v, i) => (
        <div key={i}><b suppressHydrationWarning>{now === null ? "--" : pad(v)}</b><small>{labels[i]}</small></div>
      ))}
    </div>
  );
}
