import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { q } from "@/lib/db";
import { RESOURCES } from "@/lib/resources";
import Flash from "@/components/admin/Flash";

export default async function ResourceList({ params, searchParams }: { params: Promise<{ res: string }>; searchParams: Promise<Record<string, string>> }) {
  const { res } = await params;
  const sp = await searchParams;
  const r = RESOURCES[res];
  if (!r) notFound();
  await requireUser(r.area);
  let rows: Record<string, any>[];
  if (res === "sessions") {
    const params: unknown[] = [];
    let where = "";
    if (sp.program) { params.push(Number(sp.program)); where = "WHERE s.program_id=$1"; }
    rows = await q(`SELECT s.*, p.title_en AS program_title, COALESCE((SELECT SUM(participants) FROM bookings b WHERE b.session_id=s.id AND b.status<>'cancelled'),0)::int AS booked
      FROM sessions s JOIN programs p ON p.id=s.program_id ${where} ORDER BY s.start_date DESC`, params);
  } else rows = await q(`SELECT * FROM ${r.table} ORDER BY ${r.order}`);
  const fmt = (v: any, kind?: string) => {
    if (kind === "bool") return v ? <span className="tag tag--confirmed">Yes</span> : <span className="tag">No</span>;
    if (kind === "money") return v != null ? `AED ${Number(v).toLocaleString()}` : "—";
    return v == null || v === "" ? "—" : String(v);
  };
  return (
    <>
      <div className="a-top">
        <div><h1>{r.title}</h1><p>{rows.length} {r.singular}{rows.length === 1 ? "" : "s"} · edit in English and Arabic.</p></div>
        <div className="a-actions"><Link className="a-btn a-btn--primary" href={`/admin/r/${res}/new${sp.program ? `?program=${sp.program}` : ""}`}>+ Add {r.singular}</Link></div>
      </div>
      <Flash sp={sp} />
      <div className="tbl-wrap">
        {rows.length === 0 ? <div className="empty">Nothing here yet.</div> : (
          <table className="tbl">
            <thead><tr>{r.list.map((c) => <th key={c.col}>{c.label}</th>)}<th></th></tr></thead>
            <tbody>{rows.map((row) => (
              <tr key={row.id}>
                {r.list.map((c, i) => <td key={c.col}>{i === 0 ? <Link className="row-link" href={`/admin/r/${res}/${row.id}`}>{fmt(row[c.col], c.kind)}</Link> : fmt(row[c.col], c.kind)}</td>)}
                <td><div className="row-actions">
                  {res === "programs" && <Link className="a-btn a-btn--sm" href={`/admin/r/sessions?program=${row.id}`}>Dates</Link>}
                  {r.publicPath && r.publicPath(row) && <a className="a-btn a-btn--sm" target="_blank" href={r.publicPath(row)!}>View ↗</a>}
                  <Link className="a-btn a-btn--sm" href={`/admin/r/${res}/${row.id}`}>Edit</Link>
                </div></td>
              </tr>
            ))}</tbody>
          </table>
        )}
      </div>
    </>
  );
}
