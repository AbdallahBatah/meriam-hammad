import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { q, one } from "@/lib/db";
import { getSettings, siteUrl } from "@/lib/settings";
import { autoLlms } from "@/lib/llms";
import Flash from "@/components/admin/Flash";
import ImageField from "@/components/admin/ImageField";
import ConfirmButton from "@/components/admin/Confirm";
import { saveSeo, saveSettings, deleteSeo } from "../actions";

export default async function Seo({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  await requireUser("seo");
  const sp = await searchParams;
  const s = await getSettings();
  const base = siteUrl(s);
  const pages = await q("SELECT * FROM seo ORDER BY priority DESC, path");
  const cur = sp.path === "new" ? { path: "", label: "", priority: 0.6, in_sitemap: true, changefreq: "monthly" } : sp.path ? await one("SELECT * FROM seo WHERE path=$1", [sp.path]) : null;
  const auto = await autoLlms();
  const v = (k: string) => (cur && cur[k] != null ? String(cur[k]) : "");
  return (
    <>
      <div className="a-top">
        <div><h1>SEO · GEO · Sitemap</h1><p>Titles and descriptions for Google, structured data for AI search, sitemap and llms.txt.</p></div>
        <div className="a-actions">
          <a className="a-btn" target="_blank" href="/sitemap.xml">sitemap.xml ↗</a><a className="a-btn" target="_blank" href="/robots.txt">robots.txt ↗</a><a className="a-btn" target="_blank" href="/llms.txt">llms.txt ↗</a>
        </div>
      </div>
      <Flash sp={sp} />
      <div className="a-grid a-grid--2" style={{ alignItems: "start" }}>
        <div className="a-card">
          <h2>Pages <Link className="a-btn a-btn--sm" href="/admin/seo?path=new">+ Add path</Link></h2>
          <table className="tbl"><tbody>{pages.map((p) => (
            <tr key={p.path}>
              <td><Link className="row-link" href={`/admin/seo?path=${encodeURIComponent(p.path)}`}>{p.label || p.path}</Link><div style={{ fontSize: 12, color: "var(--a-mute)" }}>{p.path}</div></td>
              <td style={{ fontSize: 12 }}><span className={"tag " + (p.title_en.length > 65 ? "tag--pending" : "")}>{p.title_en.length} ch</span> <span className={"tag " + (p.desc_en.length > 160 || p.desc_en.length < 70 ? "tag--pending" : "")}>{p.desc_en.length} ch</span></td>
              <td>{p.noindex ? <span className="tag tag--cancelled">noindex</span> : p.in_sitemap ? <span className="tag tag--confirmed">sitemap</span> : <span className="tag">hidden</span>}</td>
            </tr>
          ))}</tbody></table>
          <p style={{ fontSize: 12, color: "var(--a-mute)" }}>Programme and article pages use their own title and summary automatically. Aim for titles ≤ 60 characters and descriptions of 120–155.</p>
        </div>
        {cur ? (
          <form className="a-card" action={saveSeo}>
            <h2>{v("label") || "New page"}</h2>
            <div className="form-grid">
              <div className="f f--half"><label>Path</label><input name="path" defaultValue={v("path")} required readOnly={sp.path !== "new"} placeholder="/about" /></div>
              <div className="f f--half"><label>Label</label><input name="label" defaultValue={v("label")} /></div>
              <div className="f"><label>Meta title</label><div className="bi"><input name="title_en" defaultValue={v("title_en")} /><input name="title_ar" defaultValue={v("title_ar")} dir="rtl" /></div></div>
              <div className="f"><label>Meta description</label><div className="bi"><textarea name="desc_en" defaultValue={v("desc_en")} /><textarea name="desc_ar" defaultValue={v("desc_ar")} dir="rtl" /></div></div>
              <div className="f"><label>Keywords (optional)</label><div className="bi"><input name="keywords_en" defaultValue={v("keywords_en")} /><input name="keywords_ar" defaultValue={v("keywords_ar")} dir="rtl" /></div></div>
              <div className="f"><label>Social share image (Open Graph)</label><ImageField name="og_image" value={v("og_image")} /></div>
              <div className="f f--half"><label>Sitemap priority (0–1)</label><input type="number" step="0.1" min="0" max="1" name="priority" defaultValue={v("priority")} /></div>
              <div className="f f--half"><label>Change frequency</label><select name="changefreq" defaultValue={v("changefreq") || "monthly"}>{["daily", "weekly", "monthly", "yearly"].map((c) => <option key={c}>{c}</option>)}</select></div>
              <div className="f f--half"><label className="switch"><input type="checkbox" name="in_sitemap" defaultChecked={!!cur.in_sitemap} /> Include in sitemap</label></div>
              <div className="f f--half"><label className="switch"><input type="checkbox" name="noindex" defaultChecked={!!cur.noindex} /> Hide from Google (noindex)</label></div>
            </div>
            <div style={{ marginTop: 14, padding: 14, border: "1px solid var(--a-line)", borderRadius: 12 }}>
              <div style={{ fontSize: 12, color: "var(--a-mute)" }}>Google preview</div>
              <div style={{ color: "#1a0dab", fontSize: 18 }}>{v("title_en") || "Title"}</div>
              <div style={{ color: "#006621", fontSize: 13 }}>{base}{v("path")}</div>
              <div style={{ color: "#545454", fontSize: 13 }}>{v("desc_en")}</div>
            </div>
            <div className="a-actions" style={{ marginTop: 14 }}><button className="a-btn a-btn--primary">Save page SEO</button></div>
          </form>
        ) : <div className="a-card empty">Choose a page on the left to edit its SEO.</div>}
      </div>
      {cur && sp.path !== "new" && <form action={deleteSeo.bind(null, v("path"))} style={{ marginTop: 10 }}><ConfirmButton>Remove this path from SEO table</ConfirmButton></form>}

      <form className="a-card" action={saveSettings} style={{ marginTop: 16 }}>
        <input type="hidden" name="_back" value="/admin/seo" />
        <h2>Site-wide SEO & GEO</h2>
        <div className="form-grid">
          <div className="f f--half"><label>Website address (canonical URL)</label><input name="site_url" defaultValue={s.site_url} /><small>Used in sitemap, canonical links and hreflang. The SITE_URL secret overrides this.</small></div>
          <div className="f f--half"><label>Google Analytics 4 ID</label><input name="ga4_id" defaultValue={s.ga4_id} placeholder="G-XXXXXXX" /></div>
          <div className="f f--half"><label>Google Search Console verification code</label><input name="gsc_verification" defaultValue={s.gsc_verification} /></div>
          <div className="f f--half"><label>Meta Pixel ID (remarketing &amp; lookalike)</label><input name="meta_pixel_id" defaultValue={s.meta_pixel_id} placeholder="123456789012345" /><small>Fires PageView, Lead (form sent) and Contact (WhatsApp opened).</small></div>
          <div className="f f--half"><label>TikTok Pixel ID</label><input name="tiktok_pixel_id" defaultValue={s.tiktok_pixel_id} /></div>
          <div className="f f--half"><label>Google Ads ID</label><input name="google_ads_id" defaultValue={s.google_ads_id} placeholder="AW-123456789" /></div>
          <div className="f f--half"><label>Google Ads conversion label (lead)</label><input name="google_ads_label" defaultValue={s.google_ads_label} placeholder="AbCdEfGh123" /></div>
          <div className="f"><label>Organisation description for search & AI (structured data)</label><div className="bi"><textarea name="org_description_en" defaultValue={s.org_description_en} /><textarea name="org_description_ar" defaultValue={s.org_description_ar} dir="rtl" /></div></div>
          <div className="f"><label>llms.txt — custom text for AI assistants (leave empty to auto-generate from your content)</label><textarea className="md" name="llms_txt" defaultValue={s.llms_txt} placeholder={auto.slice(0, 600) + "\n…"} /></div>
          <div className="f"><label>Extra robots.txt disallow paths (one per line, starting with /)</label><textarea name="robots_extra" defaultValue={s.robots_extra} /></div>
        </div>
        <button className="a-btn a-btn--primary" style={{ marginTop: 14 }}>Save</button>
      </form>
    </>
  );
}
