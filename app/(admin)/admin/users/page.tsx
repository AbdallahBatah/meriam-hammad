import { requireUser } from "@/lib/auth";
import { q } from "@/lib/db";
import Flash from "@/components/admin/Flash";
import ConfirmButton from "@/components/admin/Confirm";
import { saveUser, deleteUser } from "../actions";

const ROLES: [string, string][] = [["admin", "Admin — everything"], ["editor", "Editor — content, programmes, media, SEO"], ["sales", "Sales — bookings, payments, leads"]];

export default async function Users({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  const me = await requireUser("users");
  const sp = await searchParams;
  const users = await q("SELECT id, name, email, role, active, last_login, created_at FROM users ORDER BY id");
  return (
    <>
      <div className="a-top"><div><h1>Users</h1><p>Give each team member their own login and role.</p></div></div>
      <Flash sp={sp} />
      <div className="a-grid a-grid--2" style={{ alignItems: "start" }}>
        <div>
          {users.map((u) => (
            <details className="a-card" key={u.id}>
              <summary style={{ cursor: "pointer", display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                <b>{u.name || u.email}</b><span className="tag">{u.role}</span>{!u.active && <span className="tag tag--cancelled">inactive</span>}{u.id === me.id && <span className="tag tag--new">you</span>}
                <span style={{ color: "var(--a-mute)", fontSize: 12 }}>{u.email} · last login {u.last_login ? new Date(u.last_login).toLocaleDateString("en-GB") : "never"}</span>
              </summary>
              <form action={saveUser.bind(null, u.id)} className="form-grid" style={{ marginTop: 14 }}>
                <div className="f f--half"><label>Name</label><input name="name" defaultValue={u.name} /></div>
                <div className="f f--half"><label>Email</label><input name="email" type="email" defaultValue={u.email} required /></div>
                <div className="f f--half"><label>Role</label><select name="role" defaultValue={u.role}>{ROLES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
                <div className="f f--half"><label>New password (optional)</label><input name="password" type="password" autoComplete="new-password" /></div>
                <div className="f"><label className="switch"><input type="checkbox" name="active" defaultChecked={u.active} /> Active</label></div>
                <div className="f"><button className="a-btn a-btn--primary a-btn--sm" style={{ justifySelf: "start" }}>Save user</button></div>
              </form>
              {u.id !== me.id && <form action={deleteUser.bind(null, u.id)} style={{ marginTop: 8 }}><ConfirmButton>Remove user</ConfirmButton></form>}
            </details>
          ))}
        </div>
        <form className="a-card" action={saveUser.bind(null, null)}>
          <h2>Add a user</h2>
          <div className="form-grid">
            <div className="f"><label>Name</label><input name="name" required /></div>
            <div className="f"><label>Email</label><input name="email" type="email" required /></div>
            <div className="f"><label>Role</label><select name="role" defaultValue="editor">{ROLES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
            <div className="f"><label>Password (min 8 characters)</label><input name="password" type="password" required minLength={8} autoComplete="new-password" /></div>
            <input type="hidden" name="active" value="on" />
          </div>
          <button className="a-btn a-btn--primary" style={{ marginTop: 14 }}>Create user</button>
        </form>
      </div>
    </>
  );
}
