import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { q } from "@/lib/db";
import Flash from "@/components/admin/Flash";
import StatusSelect from "@/components/admin/StatusSelect";
import { setBookingStatus } from "../actions";

export default async function Bookings({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  await requireUser("bookings");
  const sp = await searchParams;
  const where: string[] = []; const params: unknown[] = [];
  if (sp.status) { params.push(sp.status); where.push(`b.status=$${params.length}`); }
  if (sp.pay) { params.push(sp.pay); where.push(`b.payment_status=$${params.length}`); }
  if (sp.program) { params.push(Number(sp.program)); where.push(`b.program_id=$${params.length}`); }
  if (sp.from) { params.push(sp.from); where.push(`b.created_at >= $${params.length}::date`); }
  if (sp.to) { params.push(sp.to); where.push(`b.created_at < ($${params.length}::date + 1)`); }
  if (sp.q) { params.push("%" + sp.q.toLowerCase() + "%"); where.push(`(lower(b.name) LIKE $${params.length} OR lower(b.email) LIKE $${params.length} OR b.phone LIKE $${params.length} OR lower(b.ref) LIKE $${params.length})`); }
  const rows = await q(`SELECT b.* FROM bookings b ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY b.created_at DESC LIMIT 500`, params);
  const programs = await q("SELECT id, title_en FROM programs ORDER BY sort");
  const qs = new URLSearchParams(sp as Record<string, string>); qs.delete("saved"); qs.delete("deleted");
  return (
    <>
      <div className="a-top">
        <div><h1>Bookings</h1><p>Every booking and booking request from the website and the AI assistant.</p></div>
        <div className="a-actions"><a className="a-btn" href={`/api/admin/export/bookings?${qs}`}>Export to Excel</a></div>
      </div>
      <Flash sp={sp} />
      <form className="filters">
        <input name="q" placeholder="Search name, email, phone, ref" defaultValue={sp.q} />
        <select name="program" defaultValue={sp.program || ""}><option value="">All programmes</option>{programs.map((p) => <option key={p.id} value={p.id}>{p.title_en}</option>)}</select>
        <select name="status" defaultValue={sp.status || ""}><option value="">Any status</option>{["new", "confirmed", "completed", "cancelled"].map((s) => <option key={s}>{s}</option>)}</select>
        <select name="pay" defaultValue={sp.pay || ""}><option value="">Any payment</option>{["unpaid", "partial", "paid", "refunded"].map((s) => <option key={s}>{s}</option>)}</select>
        <input type="date" name="from" defaultValue={sp.from} title="From" /><input type="date" name="to" defaultValue={sp.to} title="To" />
        <button className="a-btn">Filter</button>{Object.keys(sp).length > 0 && <Link className="a-btn" href="/admin/bookings">Clear</Link>}
      </form>
      <div className="tbl-wrap">
        {rows.length === 0 ? <div className="empty">No bookings match.</div> : (
          <table className="tbl">
            <thead><tr><th>Ref</th><th>Name</th><th>Programme / date</th><th>Qty</th><th>Amount</th><th>Status</th><th>Payment</th><th>Received</th></tr></thead>
            <tbody>{rows.map((b) => (
              <tr key={b.id}>
                <td><Link className="row-link" href={`/admin/bookings/${b.id}`}>{b.ref}</Link> {b.source === "ai" && <span className="tag tag--ai">AI</span>}</td>
                <td>{b.name}<div style={{ fontSize: 12, color: "var(--a-mute)" }}>{b.phone} · {b.email}</div></td>
                <td>{b.program_title}<div style={{ fontSize: 12, color: "var(--a-mute)" }}>{b.session_label || b.preferred_date || b.school_name}</div></td>
                <td>{b.participants}{b.students ? ` · ${b.students} st.` : ""}{b.guests ? ` · ${b.guests} g.` : ""}</td>
                <td>{b.amount != null ? `${b.currency} ${Number(b.amount).toLocaleString()}` : "—"}</td>
                <td><StatusSelect id={b.id} value={b.status} options={["new", "confirmed", "completed", "cancelled"]} action={setBookingStatus} /></td>
                <td><span className={"tag tag--" + b.payment_status}>{b.payment_status}</span></td>
                <td style={{ fontSize: 12, color: "var(--a-mute)", whiteSpace: "nowrap" }}>{new Date(b.created_at).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "2-digit", hour: "2-digit", minute: "2-digit" })}</td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </div>
    </>
  );
}
