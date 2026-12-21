import { requireUser } from "@/lib/auth";
import { q } from "@/lib/db";
import Flash from "@/components/admin/Flash";
import StatusSelect from "@/components/admin/StatusSelect";
import ConfirmButton from "@/components/admin/Confirm";
import { setLeadStatus, deleteLead } from "../actions";

export default async function Leads({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  await requireUser("leads");
  const sp = await searchParams;
  const params: unknown[] = []; const where: string[] = [];
  if (sp.type) { params.push(sp.type); where.push(`type=$${params.length}`); }
  if (sp.status) { params.push(sp.status); where.push(`status=$${params.length}`); }
  if (sp.source) { params.push(sp.source); where.push(`source=$${params.length}`); }
  if (sp.q) { params.push("%" + sp.q.toLowerCase() + "%"); where.push(`(lower(name) LIKE $${params.length} OR lower(email) LIKE $${params.length} OR phone LIKE $${params.length} OR lower(message) LIKE $${params.length})`); }
  const rows = await q(`SELECT * FROM leads ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY created_at DESC LIMIT 500`, params);
  const qs = new URLSearchParams(sp as Record<string, string>); qs.delete("saved"); qs.delete("deleted");
  return (
    <>
      <div className="a-top">
        <div><h1>Leads</h1><p>Contact form, brochure requests, swarm relocation, partnerships and AI assistant leads.</p></div>
        <div className="a-actions"><a className="a-btn" href={`/api/admin/export/leads?${qs}`}>Export to Excel</a></div>
      </div>
      <Flash sp={sp} />
      <form className="filters">
        <input name="q" placeholder="Search" defaultValue={sp.q} />
        <select name="type" defaultValue={sp.type || ""}><option value="">All types</option>{["contact", "training", "school", "event", "workshop", "tasting", "membership", "hosting", "gift", "research", "community", "relocation", "partnership", "brochure", "chat", "other"].map((s) => <option key={s}>{s}</option>)}</select>
        <select name="status" defaultValue={sp.status || ""}><option value="">Any status</option>{["new", "contacted", "qualified", "won", "closed"].map((s) => <option key={s}>{s}</option>)}</select>
        <select name="source" defaultValue={sp.source || ""}><option value="">Any source</option><option value="website">Website</option><option value="ai">AI assistant</option></select>
        <button className="a-btn">Filter</button>
      </form>
      <div className="tbl-wrap">
        {rows.length === 0 ? <div className="empty">No leads yet.</div> : (
          <table className="tbl">
            <thead><tr><th>Received</th><th>Name / contact</th><th>Type</th><th>Message</th><th>Status</th><th></th></tr></thead>
            <tbody>{rows.map((l) => {
              const wa = (l.phone || "").replace(/[^0-9]/g, "");
              return (
                <tr key={l.id}>
                  <td style={{ fontSize: 12, color: "var(--a-mute)", whiteSpace: "nowrap" }}>{new Date(l.created_at).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</td>
                  <td><b>{l.name || "—"}</b>{l.organisation && <div style={{ fontSize: 12 }}>{l.organisation}</div>}<div style={{ fontSize: 12, color: "var(--a-mute)" }}>{[l.phone, l.email].filter(Boolean).join(" · ")}</div></td>
                  <td><span className="tag">{l.type}</span> {l.source === "ai" && <span className="tag tag--ai">AI</span>}{l.program_slug && <div style={{ fontSize: 11, color: "var(--a-mute)" }}>{l.program_slug}</div>}</td>
                  <td style={{ maxWidth: 380 }}><div style={{ whiteSpace: "pre-wrap", fontSize: 13 }}>{l.message}</div></td>
                  <td><StatusSelect id={l.id} value={l.status} options={["new", "contacted", "qualified", "won", "closed"]} action={setLeadStatus} /></td>
                  <td><div className="row-actions">
                    {wa && <a className="a-btn a-btn--sm" target="_blank" href={`https://wa.me/${wa}`}>WhatsApp</a>}
                    {l.email && <a className="a-btn a-btn--sm" href={`mailto:${l.email}`}>Email</a>}
                    <form action={deleteLead.bind(null, l.id)}><ConfirmButton>Delete</ConfirmButton></form>
                  </div></td>
                </tr>
              );
            })}</tbody>
          </table>
        )}
      </div>
    </>
  );
}
