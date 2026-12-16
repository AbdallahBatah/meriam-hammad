import { requireUser } from "@/lib/auth";
import { q } from "@/lib/db";
import Flash from "@/components/admin/Flash";
import ConfirmButton from "@/components/admin/Confirm";
import { uploadMedia, updateMedia, deleteMedia } from "../actions";

const CATS = ["apiaries", "training", "school", "events", "community", "founder", "general", "brochure"];

export default async function Media({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  await requireUser("media");
  const sp = await searchParams;
  const params: unknown[] = []; let where = "";
  if (sp.cat) { params.push(sp.cat); where = "WHERE category=$1"; }
  if (sp.gallery) where = (where ? where + " AND " : "WHERE ") + "in_gallery=TRUE";
  const rows = await q(`SELECT id, filename, mime, width, height, size, alt_en, alt_ar, category, in_gallery, sort, created_at FROM media ${where} ORDER BY sort, id DESC`, params);
  return (
    <>
      <div className="a-top"><div><h1>Images & gallery</h1><p>Upload photos (auto-compressed to WebP), PDFs for brochures, and choose what appears in the public gallery.</p></div></div>
      <Flash sp={sp} />
      <form action={uploadMedia} className="a-card">
        <h2>Upload</h2>
        <div className="form-grid">
          <div className="f f--half"><label>Files (images or PDF)</label><input type="file" name="files" multiple accept="image/*,application/pdf" required /></div>
          <div className="f f--half"><label>Category</label><select name="category">{CATS.map((c) => <option key={c}>{c}</option>)}</select></div>
          <div className="f"><label className="switch"><input type="checkbox" name="in_gallery" defaultChecked /> Show in the public gallery</label></div>
        </div>
        <button className="a-btn a-btn--primary" style={{ marginTop: 12 }}>Upload</button>
      </form>
      <form className="filters" style={{ marginTop: 20 }}>
        <select name="cat" defaultValue={sp.cat || ""}><option value="">All categories</option>{CATS.map((c) => <option key={c}>{c}</option>)}</select>
        <label className="switch"><input type="checkbox" name="gallery" defaultChecked={!!sp.gallery} /> Gallery only</label>
        <button className="a-btn">Filter</button>
        <span style={{ color: "var(--a-mute)" }}>{rows.length} files</span>
      </form>
      <div className="media-grid">
        {rows.map((m) => (
          <div className="media-item" key={m.id}>
            {m.mime.startsWith("image/") ? <img src={`/media/${m.id}`} alt={m.alt_en} loading="lazy" /> : <a className="pdf" href={`/media/${m.id}`} target="_blank">PDF</a>}
            <div className="meta"><span>#{m.id} · {m.category}</span>{m.in_gallery && <span className="tag tag--confirmed">Gallery</span>}</div>
            <details>
              <summary>Edit <code style={{ fontSize: 11 }}>/media/{m.id}</code></summary>
              <form action={updateMedia.bind(null, m.id)} className="form-grid" style={{ gridTemplateColumns: "1fr", marginTop: 10 }}>
                <div className="f"><label>Alt text (EN)</label><input name="alt_en" defaultValue={m.alt_en} /></div>
                <div className="f"><label>Alt text (AR)</label><input name="alt_ar" defaultValue={m.alt_ar} dir="rtl" /></div>
                <div className="f"><label>Category</label><select name="category" defaultValue={m.category}>{CATS.map((c) => <option key={c}>{c}</option>)}</select></div>
                <div className="f"><label>Order</label><input type="number" name="sort" defaultValue={m.sort} /></div>
                <div className="f"><label className="switch"><input type="checkbox" name="in_gallery" defaultChecked={m.in_gallery} /> In gallery</label></div>
                <div className="f"><label>Replace file</label><input type="file" name="replace" accept="image/*,application/pdf" /></div>
                <button className="a-btn a-btn--primary a-btn--sm">Save</button>
              </form>
              <form action={deleteMedia.bind(null, m.id)} style={{ marginTop: 8 }}><ConfirmButton>Delete</ConfirmButton></form>
            </details>
          </div>
        ))}
      </div>
    </>
  );
}
