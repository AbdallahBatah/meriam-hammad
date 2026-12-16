import { requireUser } from "@/lib/auth";
import { q } from "@/lib/db";
import Flash from "@/components/admin/Flash";
import ConfirmButton from "@/components/admin/Confirm";
import { deleteChat } from "../actions";

export default async function Chats({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  await requireUser("chats");
  const sp = await searchParams;
  const rows = await q("SELECT * FROM chats ORDER BY updated_at DESC LIMIT 100");
  return (
    <>
      <div className="a-top"><div><h1>AI conversations</h1><p>What visitors asked the bee guide. Use it to improve the FAQ and the AI notes in Settings.</p></div></div>
      <Flash sp={sp} />
      {rows.length === 0 ? <div className="a-card empty">No conversations yet.</div> : rows.map((c) => {
        let t: { role: string; text: string }[] = [];
        try { t = JSON.parse(c.transcript); } catch {}
        return (
          <details className="a-card" key={c.id}>
            <summary style={{ cursor: "pointer", display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
              <b>{new Date(c.updated_at).toLocaleString("en-GB")}</b>
              <span className="tag">{c.lang === "ar" ? "Arabic" : "English"}</span>
              <span className="tag">{t.length} messages</span>
              {c.booking_ref && <span className="tag tag--confirmed">Booking {c.booking_ref}</span>}
              {c.lead_id && <span className="tag tag--new">Lead saved</span>}
              <span style={{ color: "var(--a-mute)", fontSize: 13 }}>{t.find((m) => m.role === "user")?.text.slice(0, 90)}</span>
            </summary>
            <div className="chatlog" style={{ marginTop: 14 }} dir="auto">
              {t.map((m, i) => <div key={i} className={m.role === "user" ? "u" : "m"}>{m.text}</div>)}
            </div>
            <form action={deleteChat.bind(null, c.id)} style={{ marginTop: 10 }}><ConfirmButton>Delete conversation</ConfirmButton></form>
          </details>
        );
      })}
    </>
  );
}
