import Link from "next/link";
import { Fragment } from "react";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { one, q } from "@/lib/db";
import Flash from "@/components/admin/Flash";
import ConfirmButton from "@/components/admin/Confirm";
import { updateBooking, deleteBooking, addPayment } from "../../actions";

export default async function BookingDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string>> }) {
  await requireUser("bookings");
  const { id } = await params;
  const sp = await searchParams;
  const b = await one("SELECT * FROM bookings WHERE id=$1", [Number(id)]);
  if (!b) notFound();
  const pays = await q("SELECT * FROM payments WHERE booking_id=$1 ORDER BY created_at", [b.id]);
  const paid = pays.filter((p) => p.status === "paid").reduce((a, p) => a + Number(p.amount), 0);
  const rows: [string, string][] = [
    ["Programme", b.program_title], ["Date", b.session_label || "—"], ["Name", b.name], ["Phone", b.phone], ["Email", b.email],
    ["Participants", String(b.participants)], ["Preferred date", b.preferred_date], ["School", [b.school_name, b.grade, b.students && b.students + " students"].filter(Boolean).join(" · ")],
    ["Event", [b.event_type, b.event_location, b.guests && b.guests + " guests"].filter(Boolean).join(" · ")], ["Source", b.source === "ai" ? "AI assistant" : "Website form"],
    ["Language", b.lang === "ar" ? "Arabic" : "English"], ["Received", new Date(b.created_at).toLocaleString("en-GB")],
  ].filter(([, v]) => v) as [string, string][];
  const wa = (b.phone || "").replace(/[^0-9]/g, "");
  return (
    <>
      <div className="a-top">
        <div><h1>Booking {b.ref}</h1><p><span className={"tag tag--" + b.status}>{b.status}</span> <span className={"tag tag--" + b.payment_status}>{b.payment_status}</span></p></div>
        <div className="a-actions">
          {wa && <a className="a-btn" target="_blank" href={`https://wa.me/${wa}?text=${encodeURIComponent(`Hello ${b.name}, this is The Swarm by Meriem about your booking ${b.ref}.`)}`}>WhatsApp customer</a>}
          {b.email && <a className="a-btn" href={`mailto:${b.email}?subject=${encodeURIComponent("Your booking " + b.ref)}`}>Email</a>}
          <Link className="a-btn" href="/admin/bookings">← All bookings</Link>
        </div>
      </div>
      <Flash sp={sp} />
      <div className="a-grid a-grid--2" style={{ alignItems: "start" }}>
        <div>
          <div className="a-card"><h2>Details</h2><dl className="kv2">{rows.map(([k, v]) => <Fragment key={k}><dt>{k}</dt><dd>{v}</dd></Fragment>)}</dl></div>
          <form className="a-card" action={updateBooking.bind(null, b.id)}>
            <h2>Manage</h2>
            <div className="form-grid">
              <div className="f f--half"><label>Status</label><select name="status" defaultValue={b.status}>{["new", "confirmed", "completed", "cancelled"].map((s) => <option key={s}>{s}</option>)}</select></div>
              <div className="f f--half"><label>Participants</label><input type="number" name="participants" defaultValue={b.participants} min={1} /></div>
              <div className="f f--half"><label>Amount due ({b.currency})</label><input type="number" step="0.01" name="amount" defaultValue={b.amount ?? ""} /></div>
              <div className="f"><label>Notes (visitor notes + internal)</label><textarea name="notes" defaultValue={b.notes} /></div>
            </div>
            <div className="a-actions" style={{ marginTop: 14, justifyContent: "space-between" }}>
              <button className="a-btn a-btn--primary">Save</button>
            </div>
          </form>
          <form action={deleteBooking.bind(null, b.id)} style={{ marginTop: 12 }}><ConfirmButton>Delete booking</ConfirmButton></form>
        </div>
        <div>
          <div className="a-card">
            <h2>Payments <span style={{ fontSize: 13, color: "var(--a-mute)" }}>{b.currency} {paid.toLocaleString()} / {b.amount != null ? Number(b.amount).toLocaleString() : "—"}</span></h2>
            {pays.length === 0 ? <p style={{ color: "var(--a-mute)" }}>No payments recorded yet.</p> : (
              <table className="tbl"><tbody>{pays.map((p) => <tr key={p.id}><td>{p.paid_at}</td><td>{p.method.replace("_", " ")}</td><td>{p.currency} {Number(p.amount).toLocaleString()}</td><td><span className={"tag tag--" + p.status}>{p.status}</span></td></tr>)}</tbody></table>
            )}
          </div>
          <form className="a-card" action={addPayment}>
            <h2>Record a payment</h2>
            <input type="hidden" name="booking_ref" value={b.ref} /><input type="hidden" name="_back" value={`/admin/bookings/${b.id}?saved=1`} />
            <div className="form-grid">
              <div className="f f--half"><label>Amount</label><input type="number" step="0.01" name="amount" required defaultValue={b.amount != null ? Math.max(0, Number(b.amount) - paid) : ""} /></div>
              <div className="f f--half"><label>Date</label><input type="date" name="paid_at" defaultValue={new Date().toISOString().slice(0, 10)} /></div>
              <div className="f f--half"><label>Method</label><select name="method">{[["bank_transfer", "Bank transfer"], ["cash", "Cash"], ["card", "Card (POS / link)"], ["other", "Other"]].map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
              <div className="f f--half"><label>Status</label><select name="status">{["paid", "pending", "refunded", "failed"].map((s) => <option key={s}>{s}</option>)}</select></div>
              <div className="f"><label>Reference / receipt no.</label><input name="reference" /></div>
              <div className="f"><label>Notes</label><input name="notes" /></div>
            </div>
            <button className="a-btn a-btn--honey" style={{ marginTop: 14 }}>Add payment</button>
            <p style={{ fontSize: 12, color: "var(--a-mute)", margin: "10px 0 0" }}>A paid payment marks a new booking as confirmed automatically.</p>
          </form>
        </div>
      </div>
    </>
  );
}
