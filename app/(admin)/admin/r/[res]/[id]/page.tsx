import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { one, q } from "@/lib/db";
import { RESOURCES } from "@/lib/resources";
import Flash from "@/components/admin/Flash";
import ConfirmButton from "@/components/admin/Confirm";
import ImageField from "@/components/admin/ImageField";
import { saveResource, deleteResource } from "../../../actions";

export default async function ResourceEdit({ params, searchParams }: { params: Promise<{ res: string; id: string }>; searchParams: Promise<Record<string, string>> }) {
  const { res, id } = await params;
  const sp = await searchParams;
  const r = RESOURCES[res];
  if (!r) notFound();
  await requireUser(r.area);
  const isNew = id === "new";
  const row: Record<string, any> = isNew ? { published: true, currency: "AED", seats: 12, status: "open", booking_mode: "request", category: "training", kind: "focus", program_id: sp.program ? Number(sp.program) : "" } : (await one(`SELECT * FROM ${r.table} WHERE id=$1`, [Number(id)])) || notFound();
  const programs = r.parent ? await q("SELECT id, title_en FROM programs ORDER BY sort") : [];
  const val = (c: string) => (row[c] === null || row[c] === undefined ? "" : String(row[c]));

  return (
    <>
      <div className="a-top">
        <div><h1>{isNew ? `New ${r.singular}` : val("title_en") || val("q_en") || val("label_en") || r.singular}</h1><p>{r.title}</p></div>
        <div className="a-actions">
          {!isNew && r.publicPath && r.publicPath(row) && <><a className="a-btn" target="_blank" href={r.publicPath(row)!}>View EN ↗</a><a className="a-btn" target="_blank" href={"/ar" + r.publicPath(row)!}>View AR ↗</a></>}
          <Link className="a-btn" href={`/admin/r/${res}`}>← Back</Link>
        </div>
      </div>
      <Flash sp={sp} />
      <form action={saveResource.bind(null, res, isNew ? null : Number(id))} className="a-card">
        <div className="form-grid">
          {r.fields.map((f) => {
            const cls = "f" + (f.half ? " f--half" : "");
            const label = <label>{f.label}{f.required ? " *" : ""}</label>;
            if (f.bi) {
              const Input = (lang: "en" | "ar") => {
                const name = `${f.name}_${lang}`;
                const common = { name, defaultValue: val(name), dir: lang === "ar" ? "rtl" : "ltr" } as const;
                if (f.type === "textarea") return <textarea {...common} />;
                if (f.type === "markdown") return <textarea {...common} className="md" />;
                return <input {...common} />;
              };
              return (
                <div className={cls} key={f.name}>
                  {label}
                  <div className="bi">
                    <div><span className="lang">ENGLISH</span>{Input("en")}</div>
                    <div><span className="lang">العربية</span>{Input("ar")}</div>
                  </div>
                  {f.help && <small>{f.help}</small>}
                </div>
              );
            }
            let input: React.ReactNode;
            if (f.type === "bool") input = <label className="switch"><input type="checkbox" name={f.name} defaultChecked={!!row[f.name]} /> {f.label}</label>;
            else if (f.type === "select" && f.name === "program_id") input = <select name={f.name} defaultValue={val(f.name)} required><option value="">Choose…</option>{programs.map((p) => <option key={p.id} value={p.id}>{p.title_en}</option>)}</select>;
            else if (f.type === "select") input = <select name={f.name} defaultValue={val(f.name)}>{f.options!.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>;
            else if (f.type === "image") input = <ImageField name={f.name} value={val(f.name)} />;
            else if (f.type === "number") input = <input type="number" step="any" name={f.name} defaultValue={val(f.name)} />;
            else if (f.type === "date") input = <input type="date" name={f.name} defaultValue={val(f.name)} />;
            else if (f.type === "textarea") input = <textarea name={f.name} defaultValue={val(f.name)} />;
            else input = <input name={f.name} defaultValue={val(f.name)} />;
            return <div className={cls} key={f.name}>{f.type !== "bool" && label}{input}{f.help && <small>{f.help}</small>}</div>;
          })}
        </div>
        <div className="a-actions" style={{ marginTop: 20 }}><button className="a-btn a-btn--primary">Save</button></div>
      </form>
      {!isNew && (
        <form action={deleteResource.bind(null, res, Number(id))} style={{ marginTop: 14 }}>
          <ConfirmButton>Delete this {r.singular}</ConfirmButton>
        </form>
      )}
    </>
  );
}
