export default function Flash({ sp }: { sp: Record<string, string | undefined> }) {
  const ERR: Record<string, string> = {
    self: "You can't deactivate, demote or delete your own account.", password: "Passwords need at least 8 characters.",
    exists: "A user with that email already exists.", current: "Your current password is wrong.", short: "The new password needs at least 8 characters.",
    amount: "Please enter an amount.", path: "The path must start with /", email: "Email is required.",
  };
  if (sp.error) return <div className="flash flash--err">{ERR[sp.error] || sp.error}</div>;
  if (sp.saved) return <div className="flash flash--ok">Saved.</div>;
  if (sp.deleted) return <div className="flash flash--ok">Deleted.</div>;
  return null;
}
