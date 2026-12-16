import "@fontsource-variable/manrope/wght.css";
import "../../tajawal.css";
import "./admin.css";
import type { Metadata } from "next";
import { currentUser, can } from "@/lib/auth";
import { q } from "@/lib/db";
import AdminNav from "@/components/admin/AdminNav";
import { logout } from "./actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin · The Swarm by Meriem", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const u = await currentUser();
  if (!u) return <html lang="en"><body>{children}</body></html>;
  const [c] = await q("SELECT (SELECT COUNT(*) FROM leads WHERE status='new')::int AS leads, (SELECT COUNT(*) FROM bookings WHERE status='new')::int AS bookings");
  const items = [
    { h: "Overview" },
    { href: "/admin", label: "Dashboard", area: "dashboard" },
    { h: "Sales" },
    { href: "/admin/bookings", label: "Bookings", area: "bookings", badge: c.bookings },
    { href: "/admin/payments", label: "Payments", area: "payments" },
    { href: "/admin/leads", label: "Leads", area: "leads", badge: c.leads },
    { href: "/admin/chats", label: "AI conversations", area: "chats" },
    { h: "Programmes" },
    { href: "/admin/r/programs", label: "Courses & programmes", area: "programs" },
    { href: "/admin/r/sessions", label: "Dates & seats", area: "sessions" },
    { h: "Website" },
    { href: "/admin/content", label: "Page content (EN/AR)", area: "content" },
    { href: "/admin/media", label: "Images & gallery", area: "media" },
    { href: "/admin/r/posts", label: "Journal (blog)", area: "posts" },
    { href: "/admin/r/projects", label: "Research & projects", area: "projects" },
    { href: "/admin/r/faqs", label: "FAQ", area: "faqs" },
    { href: "/admin/seo", label: "SEO · GEO · Sitemap", area: "seo" },
    { h: "Settings" },
    { href: "/admin/settings", label: "Contact, payments & AI", area: "settings" },
    { href: "/admin/users", label: "Users", area: "users" },
  ].filter((i) => !("area" in i) || can(u, i.area as string));
  return (
    <html lang="en">
      <body>
        <div className="a-shell">
          <aside className="a-side">
            <div className="a-side__brand">
              <img src="/brand/mark-gold.svg" alt="" />
              <div><b>The Swarm</b><small>Admin panel</small></div>
            </div>
            <AdminNav items={items} />
            <div className="a-side__foot">
              <span>{u.name || u.email} · {u.role}</span>
              <a href="/admin/account">My password</a>
              <a href="/" target="_blank">View website ↗</a>
              <form action={logout}><button>Sign out</button></form>
            </div>
          </aside>
          <div className="a-main">{children}</div>
        </div>
      </body>
    </html>
  );
}
