import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { allContent } from "@/lib/content";
import { GROUPS, groupOf } from "@/lib/content-defaults";
import Flash from "@/components/admin/Flash";
import ImageField from "@/components/admin/ImageField";
import { saveContent } from "../actions";

const PAGE_LINK: Record<string, string> = { home: "/", about: "/about", training: "/b-school", school: "/b-school", events: "/workshop", bschool: "/b-school", workshop: "/workshop", community: "/community", inquiry: "/contact", giftshop: "/gift-shop", programme: "/b-school#courses", research: "/research", gallery: "/gallery", blog: "/blog", contact: "/contact", book: "/book", legal: "/privacy", global: "/", chat: "/", img: "/" };

export default async function Content({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  await requireUser("content");
  const sp = await searchParams;
  const group = sp.group && GROUPS[sp.group] ? sp.group : "home";
  const all = await allContent();
  const items = all.filter((c) => groupOf(c.key) === group);
  const human = (k: string) => k.split(".").slice(1).join(" › ").replace(/\b(t|d)$/, (m) => (m === "t" ? "title" : "text"));
  return (
    <>
      <div className="a-top">
        <div><h1>Page content</h1><p>Edit every text on the website in English and Arabic. Leave a field as it is to keep the default.</p></div>
        <div className="a-actions"><a className="a-btn" target="_blank" href={PAGE_LINK[group]}>View EN ↗</a><a className="a-btn" target="_blank" href={"/ar" + (PAGE_LINK[group] === "/" ? "" : PAGE_LINK[group])}>View AR ↗</a></div>
      </div>
      <Flash sp={sp} />
      <nav className="ctab">{Object.entries(GROUPS).map(([g, l]) => <Link key={g} href={`/admin/content?group=${g}`} className={g === group ? "on" : ""}>{l}</Link>)}</nav>
      <form action={saveContent} className="a-card">
        <input type="hidden" name="_group" value={group} />
        {items.map((c) => {
          const en = c.en || c.def.en, ar = c.ar || c.def.ar;
          const edited = c.en !== "" || c.ar !== "";
          const long = c.type === "long" || en.length > 90;
          return (
            <div className="citem" key={c.key}>
              <div className="citem__head"><b style={{ textTransform: "capitalize" }}>{human(c.key)}</b><span>{edited && <span className="edited">EDITED · </span>}<code>{c.key}</code></span></div>
              {c.type === "image" ? (
                <><ImageField name={"en::" + c.key} value={en} /><input type="hidden" name={"ar::" + c.key} value="" /></>
              ) : (
                <div className="bi">
                  <div className="f" style={{ gap: 4 }}><span className="lang" style={{ fontSize: 11, fontWeight: 700, color: "var(--a-mute)" }}>ENGLISH</span>{long ? <textarea name={"en::" + c.key} defaultValue={en} rows={Math.min(10, Math.ceil(en.length / 70) + 1)} /> : <input name={"en::" + c.key} defaultValue={en} />}</div>
                  <div className="f" style={{ gap: 4 }}><span className="lang" style={{ fontSize: 11, fontWeight: 700, color: "var(--a-mute)" }}>العربية</span>{long ? <textarea name={"ar::" + c.key} defaultValue={ar} dir="rtl" rows={Math.min(10, Math.ceil(ar.length / 70) + 1)} /> : <input name={"ar::" + c.key} defaultValue={ar} dir="rtl" />}</div>
                </div>
              )}
            </div>
          );
        })}
        <div style={{ position: "sticky", bottom: 0, background: "#fff", padding: "14px 0 0", borderTop: "1px solid var(--a-line)", marginTop: 10 }}>
          <button className="a-btn a-btn--primary">Save {GROUPS[group].split("—")[0].trim()}</button>
        </div>
      </form>
    </>
  );
}
