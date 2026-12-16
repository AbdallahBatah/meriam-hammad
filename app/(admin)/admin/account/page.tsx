import { requireUser } from "@/lib/auth";
import Flash from "@/components/admin/Flash";
import { changeMyPassword } from "../actions";

export default async function Account({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const u = await requireUser();
  const sp = await searchParams;
  return (
    <>
      <div className="a-top"><div><h1>My account</h1><p>{u.email}</p></div></div>
      <Flash sp={sp} />
      <form className="a-card" action={changeMyPassword} style={{ maxWidth: 520 }}>
        <h2>Change password</h2>
        <div className="form-grid" style={{ gridTemplateColumns: "1fr" }}>
          <div className="f"><label>Current password</label><input type="password" name="current" required autoComplete="current-password" /></div>
          <div className="f"><label>New password (min 8)</label><input type="password" name="next" required minLength={8} autoComplete="new-password" /></div>
        </div>
        <button className="a-btn a-btn--primary" style={{ marginTop: 14 }}>Update password</button>
      </form>
    </>
  );
}
