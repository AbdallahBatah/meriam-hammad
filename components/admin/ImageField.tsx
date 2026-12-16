"use client";
import { useState } from "react";

type M = { id: number; url: string; alt: string; mime: string };
/** Image slot input: paste a URL, pick from the library, or upload a new image. */
export default function ImageField({ name, value }: { name: string; value: string }) {
  const [v, setV] = useState(value);
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<M[]>([]);
  const [busy, setBusy] = useState(false);
  const load = async () => { setOpen(true); const r = await fetch("/api/admin/media"); setItems(await r.json()); };
  const upload = async (f: File) => {
    setBusy(true);
    const fd = new FormData(); fd.append("file", f);
    const r = await fetch("/api/admin/media", { method: "POST", body: fd });
    const j = await r.json(); setBusy(false);
    if (j.url) setV(j.url); else alert(j.error || "Upload failed");
  };
  return (
    <div className="imgfield">
      <div className="imgfield__prev" style={{ backgroundImage: v ? `url("${v}")` : undefined }} />
      <div>
        <input name={name} value={v} onChange={(e) => setV(e.target.value)} placeholder="/media/12 or https://…" />
        <div className="imgfield__btns">
          <button type="button" className="a-btn a-btn--sm" onClick={load}>Choose from library</button>
          <label className="a-btn a-btn--sm" style={{ cursor: "pointer" }}>{busy ? "Uploading…" : "Upload new"}
            <input type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
          </label>
          {v && <button type="button" className="a-btn a-btn--sm" onClick={() => setV("")}>Clear</button>}
        </div>
      </div>
      {open && (
        <div className="picker" onClick={() => setOpen(false)}>
          <div className="picker__box" onClick={(e) => e.stopPropagation()}>
            <div className="picker__head"><b>Image library</b><button type="button" className="a-btn a-btn--sm" onClick={() => setOpen(false)}>Close</button></div>
            <div className="picker__grid">
              {items.filter((i) => i.mime.startsWith("image/")).map((i) => (
                <button type="button" key={i.id} onClick={() => { setV(i.url); setOpen(false); }} title={i.alt}><img src={i.url} alt={i.alt} loading="lazy" /></button>
              ))}
              {items.length === 0 && <p>Loading…</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
