import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { q } from "@/lib/db";
import { getSettings } from "@/lib/settings";

const d = (v: any) => (v ? new Date(v).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : "");
const aed = (n: any) => "AED " + Number(n || 0).toLocaleString("en-US");

export default async function Dashboard({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const u = await requireUser();
  const sp = await searchParams;
  const s = await getSettings();
  const [k] = await q(`SELECT
    (SELECT COUNT(*) FROM bookings WHERE created_at > NOW() - INTERVAL '30 days')::int AS b30,
    (SELECT COUNT(*) FROM bookings WHERE status='new')::int AS bnew,
    (SELECT COUNT(*) FROM leads WHERE created_at > NOW() - INTERVAL '30 days')::int AS l30,
    (SELECT COUNT(*) FROM leads WHERE status='new')::int AS lnew,
    (SELECT COALESCE(SUM(amount),0) FROM payments WHERE status='paid')::numeric AS paid,
    (SELECT COALESCE(SUM(b.amount),0) FROM bookings b WHERE b.status<>'cancelled' AND b.payment_status IN ('unpaid','partial'))::numeric AS due,
    (SELECT COUNT(*) FROM chats WHERE updated_at > NOW() - INTERVAL '30 days')::int AS chats`);
  const sessions = await q(`SELECT s.*, p.title_en, COALESCE((SELECT SUM(participants) FROM bookings b WHERE b.session_id=s.id AND b.status<>'cancelled'),0)::int AS booked
    FROM sessions s JOIN programs p ON p.id=s.program_id WHERE s.end_date >= $1 OR s.end_date='' ORDER BY s.start_date LIMIT 6`, [new Date().toISOString().slice(0, 10)]);
  const bookings = await q("SELECT id, ref, name, program_title, status, payment_status, amount, source, created_at FROM bookings ORDER BY created_at DESC LIMIT 6");
  const leads = await q("SELECT id, name, type, status, source, created_at FROM leads ORDER BY created_at DESC LIMIT 6");
  return (
    <>
      {sp.denied && <div className="flash flash--err">Your role doesn't have access to that area.</div>}
      <div className="a-top">
        <div><h1>Welcome, {u.name || "team"} 🐝</h1><p>Here's what's happening at The Swarm.</p></div>
        <div className="a-actions">
          <Link className="a-btn" href="/admin/r/sessions/new">+ Add dates</Link>
          <Link className="a-btn a-btn--primary" href="/admin/payments">Record payment</Link>
        </div>
      </div>
      {!process.env.GEMINI_API_KEY && <div className="flash flash--err">The AI assistant is offline: add GEMINI_API_KEY in your hosting secrets to switch it on.</div>}
      {s.bank_iban === "" && <div className="flash flash--err" style={{ background: "#fff4d6", color: "#7a5a00" }}>Add your bank details in <Link href="/admin/settings">Settings</Link> so they show on booking confirmations.</div>}
      <div className="a-grid a-grid--4">
        <div className="a-card kpi"><small>Bookings · 30 days</small><b>{k.b30}</b><span>{k.bnew} new to review</span></div>
        <div className="a-card kpi"><small>Leads · 30 days</small><b>{k.l30}</b><span>{k.lnew} new</span></div>
        <div className="a-card kpi"><small>Payments received</small><b>{aed(k.paid)}</b><span>{aed(k.due)} outstanding</span></div>
        <div className="a-card kpi"><small>AI conversations</small><b>{k.chats}</b><span>last 30 days</span></div>
      </div>
      <div className="a-grid a-grid--2" style={{ marginTop: 16 }}>
        <div className="a-card">
          <h2>Upcoming dates <Link className="a-btn a-btn--sm" href="/admin/r/sessions">Manage</Link></h2>
          {sessions.length === 0 ? <div className="empty">No upcoming dates.</div> : sessions.map((x) => (
            <div key={x.id} style={{ padding: "10px 0", borderBottom: "1px solid #f0ede0" }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}><b>{x.title_en}</b><span className={"tag tag--" + (x.status === "open" ? "confirmed" : "cancelled")}>{x.status}</span></div>
              <div style={{ color: "var(--a-mute)", fontSize: 13, margin: "2px 0 6px" }}>{x.label_en} · {x.start_date} → {x.end_date} · {x.booked}/{x.seats} seats</div>
              <div className="bar"><i style={{ width: `${Math.min(100, (x.booked / Math.max(1, x.seats)) * 100)}%` }} /></div>
            </div>
          ))}
        </div>
        <div className="a-card">
          <h2>Latest bookings <Link className="a-btn a-btn--sm" href="/admin/bookings">All</Link></h2>
          {bookings.length === 0 ? <div className="empty">No bookings yet.</div> : (
            <table className="tbl"><tbody>{bookings.map((b) => (
              <tr key={b.id}><td><Link className="row-link" href={`/admin/bookings/${b.id}`}>{b.ref}</Link><div style={{ fontSize: 12, color: "var(--a-mute)" }}>{b.name} · {b.program_title}</div></td>
                <td><span className={"tag tag--" + b.status}>{b.status}</span> {b.source === "ai" && <span className="tag tag--ai">AI</span>}</td>
                <td><span className={"tag tag--" + b.payment_status}>{b.payment_status}</span></td><td style={{ fontSize: 12, color: "var(--a-mute)" }}>{d(b.created_at)}</td></tr>
            ))}</tbody></table>
          )}
        </div>
      </div>
      <div className="a-card" style={{ marginTop: 16 }}>
        <h2>Latest leads <Link className="a-btn a-btn--sm" href="/admin/leads">All</Link></h2>
        {leads.length === 0 ? <div className="empty">No leads yet.</div> : (
          <table className="tbl"><tbody>{leads.map((l) => (
            <tr key={l.id}><td><b>{l.name || "—"}</b></td><td><span className="tag">{l.type}</span> {l.source === "ai" && <span className="tag tag--ai">AI</span>}</td><td><span className={"tag tag--" + l.status}>{l.status}</span></td><td style={{ fontSize: 12, color: "var(--a-mute)" }}>{d(l.created_at)}</td></tr>
          ))}</tbody></table>
        )}
      </div>
    </>
  );
}
