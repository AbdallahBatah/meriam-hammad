import Link from "next/link";

export default function PageHero({ label, title, text, image, crumbs, children }: {
  label: string; title: string; text?: string; image?: string; crumbs?: { href: string; label: string }[]; children?: React.ReactNode;
}) {
  return (
    <section className="phero">
      <div className="container phero__grid">
        <div data-bee-stop="center" data-bee-x="0.5">
          {crumbs && (
            <nav className="crumbs" aria-label="Breadcrumb">
              {crumbs.map((c, i) => (<span key={i} style={{ display: "contents" }}>{i > 0 && <span aria-hidden>/</span>}<Link href={c.href}>{c.label}</Link></span>))}
            </nav>
          )}
          <div style={{ marginTop: 22 }}><span className="eyebrow">{label}</span></div>
          <h1 className="display d-xl" data-reveal>{title}</h1>
          {text && <p className="lead" data-reveal style={{ ["--d" as string]: ".1s" }}>{text}</p>}
          {children}
        </div>
        {image && (
          <div className="phero__hex" data-reveal="scale"><img src={image} alt="" data-parallax="10" /></div>
        )}
      </div>
    </section>
  );
}
