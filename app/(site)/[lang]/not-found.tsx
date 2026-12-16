import Link from "next/link";
export default function NotFound() {
  return (
    <section className="phero" style={{ minHeight: "80vh" }}>
      <div className="container" data-bee-stop="center">
        <span className="eyebrow">404</span>
        <h1 className="display d-xl">This cell is empty.</h1>
        <p className="lead">The page you are looking for has flown away. · هذه الصفحة غير موجودة.</p>
        <div style={{ display: "flex", gap: 12, marginTop: 30 }}><Link href="/" className="btn btn--honey">Home</Link><Link href="/ar" className="btn">الرئيسية</Link></div>
      </div>
    </section>
  );
}
