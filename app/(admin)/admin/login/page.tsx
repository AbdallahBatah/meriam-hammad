import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import LoginForm from "@/components/admin/LoginForm";

export default async function Login() {
  if (await currentUser()) redirect("/admin");
  return (
    <div className="login">
      <div className="login__box">
        <img src="/brand/stacked-green.png" alt="The Swarm by Meriem" />
        <LoginForm />
      </div>
    </div>
  );
}
