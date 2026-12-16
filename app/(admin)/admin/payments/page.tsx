import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { q } from "@/lib/db";
import Flash from "@/components/admin/Flash";
import StatusSelect from "@/components/admin/StatusSelect";
import { addPayment, setPaymentStatus } from "../actions";

export default async function Payments({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  await requireUser("payments");
  const sp = await searchParams;
  const params: unknown[] = []; const where: string[] = [];
  if (sp.status) { params.push(sp.status); where.push(`p.status=$${params.length}`); }
  if (sp.method) { params.push(sp.method); where.push(`p.method=$${params.length}`); }
  if (sp.from) { params.push(sp.from); where.push(`p.paid_at >= $${params.length}`); }
  if (sp.to) { params.push(sp.to); where.push(`p.paid_at <= $${params.length}`); }
  const rows = await q(`SELECT p.*, b.id AS bid, b.program_title FROM payments p LEFT JOIN bookings b ON b.id=p.booking_id ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY p.paid_at DESC, p.id DESC LIMIT 500`, params);
  const total = rows.filter((r) => r.status === "paid").reduce((a, r) => a + Number(r.amount), 0);
  const due = await q("SELECT id, ref, name, program_title, amount, currency, payment_status FROM bookings WHERE status<>'cancelled' AND amount IS NOT NULL AND payment_status IN ('unpaid','partial') ORDER BY created_at DESC LIMIT 50");
  const qs = new URLSearchParams(sp as Record<string, string>); qs.delete("saved");
  return (
    <>
      <div className="a-top">
        <div><h1>Payments</h1><p>Record bank transfers, cash and card payments. Online card payment can be connected later.</p></div>
        <div className="a-actions"><a className="a-btn" href={`/api/admin/export/payments?${qs}`}>Export to Excel</a></div>
      </div>
      <Flash sp={sp} />
      <div className="a-grid a-grid--2" style={{ alignItems: "start" }}>
        <form className="a-card" action={addPayment}>
          <h2>Record a payment</h2>
          <div className="form-grid">
            <div className="f f--half"><label>Booking ref</label><input name="booking_ref" placeholder="SWM-XXXXX" list="dueRefs" /></div>
            <datalist id="dueRefs">{due.map((d) => <option key={d.id} value={d.ref}>{d.name} · {d.program_title}</option>)}</datalist>
            <div className="f f--half"><label>Payer (if no booking)</label><input name="payer" /></div>
            <div className="f f--half"><label>Amount (AED)</label><input type="number" step="0.01" name="amount" required /></div>
            <div className="f f--half"><label>Date</label><input type="date" name="paid_at" defaultValue={new Date().toISOString().slice(0, 10)} /></div>
            <div className="f f--half"><label>Method</label><select name="method">{[["bank_transfer", "Bank transfer"], ["cash", "Cash"], ["card", "Card (POS / link)"], ["other", "Other"]].map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
            <div className="f f--half"><label>Status</label><select name="status">{["paid", "pending", "refunded", "failed"].map((s) => <option key={s}>{s}</option>)}</select></div>
            <div className="f"><label>Reference / receipt no.</label><input name="reference" /></div>
          </div>
          <button className="a-btn a-btn--primary" style={{ marginTop: 14 }}>Save payment</button>
        </form>
        <div className="a-card">
          <h2>Awaiting payment</h2>
          {due.length === 0 ? <p style={{ color: "var(--a-mute)" }}>Nothing outstanding.</p> : (
            <table className="tbl"><tbody>{due.map((d) => <tr key={d.id}><td><Link className="row-link" href={`/admin/bookings/${d.id}`}>{d.ref}</Link><div style={{ fontSize: 12, color: "var(--a-mute)" }}>{d.name} · {d.program_title}</div></td><td>{d.currency} {Number(d.amount).toLocaleString()}</td><td><span className={"tag tag--" + d.payment_status}>{d.payment_status}</span></td></tr>)}</tbody></table>
          )}
        </div>
      </div>
      <form className="filters" style={{ marginTop: 20 }}>
        <select name="status" defaultValue={sp.status || ""}><option value="">Any status</option>{["paid", "pending", "refunded", "failed"].map((s) => <option key={s}>{s}</option>)}</select>
        <select name="method" defaultValue={sp.method || ""}><option value="">Any method</option>{["bank_transfer", "cash", "card", "other"].map((s) => <option key={s}>{s}</option>)}</select>
        <input type="date" name="from" defaultValue={sp.from} /><input type="date" name="to" defaultValue={sp.to} />
        <button className="a-btn">Filter</button>
        <span style={{ marginInlineStart: "auto", fontWeight: 700 }}>Paid in view: AED {total.toLocaleString()}</span>
      </form>
      <div className="tbl-wrap">
        {rows.length === 0 ? <div className="empty">No payments yet.</div> : (
          <table className="tbl">
            <thead><tr><th>Date</th><th>Booking</th><th>Payer</th><th>Method</th><th>Amount</th><th>Status</th><th>Reference</th></tr></thead>
            <tbody>{rows.map((p) => (
              <tr key={p.id}>
                <td>{p.paid_at}</td>
                <td>{p.bid ? <Link className="row-link" href={`/admin/bookings/${p.bid}`}>{p.booking_ref}</Link> : p.booking_ref || "—"}<div style={{ fontSize: 12, color: "var(--a-mute)" }}>{p.program_title}</div></td>
                <td>{p.payer}</td><td>{p.method.replace("_", " ")}</td><td>{p.currency} {Number(p.amount).toLocaleString()}</td>
                <td><StatusSelect id={p.id} value={p.status} options={["pending", "paid", "refunded", "failed"]} action={setPaymentStatus} /></td>
                <td>{p.reference}</td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </div>
    </>
  );
}
