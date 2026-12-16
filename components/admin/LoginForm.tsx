"use client";
import { useActionState } from "react";
import { login } from "@/app/(admin)/admin/actions";

export default function LoginForm() {
  const [state, action, pending] = useActionState(login, null as null | { error?: string });
  return (
    <form action={action} className="form-grid" style={{ gridTemplateColumns: "1fr" }}>
      <div className="f"><label>Email</label><input name="email" type="email" required autoComplete="username" /></div>
      <div className="f"><label>Password</label><input name="password" type="password" required autoComplete="current-password" /></div>
      {state?.error && <div className="flash flash--err" style={{ margin: 0 }}>{state.error}</div>}
      <button className="a-btn a-btn--primary" style={{ justifyContent: "center", padding: 12 }} disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
