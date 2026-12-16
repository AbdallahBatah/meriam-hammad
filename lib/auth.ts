import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getSettings } from "./settings";
import { one } from "./db";

export const COOKIE = "swarm_session";
export type Role = "admin" | "editor" | "sales";
export type SessionUser = { id: number; email: string; name: string; role: Role };

async function key() {
  const s = await getSettings();
  return new TextEncoder().encode(process.env.AUTH_SECRET || s.auth_secret || "dev-secret-change-me");
}

export async function createSession(u: SessionUser) {
  const token = await new SignJWT({ uid: u.id, role: u.role })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(await key());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

export async function currentUser(): Promise<SessionUser | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, await key());
    const u = await one<SessionUser & { active: boolean }>(
      "SELECT id,email,name,role,active FROM users WHERE id=$1",
      [payload.uid]
    );
    if (!u || !u.active) return null;
    return { id: u.id, email: u.email, name: u.name, role: u.role };
  } catch {
    return null;
  }
}

/** Area permissions per role */
const AREAS: Record<Role, string[]> = {
  admin: ["*"],
  editor: ["dashboard", "content", "media", "programs", "sessions", "posts", "projects", "faqs", "seo", "chats"],
  sales: ["dashboard", "bookings", "payments", "leads", "chats", "programs", "sessions"],
};
export function can(u: SessionUser, area: string) {
  const a = AREAS[u.role] || [];
  return a.includes("*") || a.includes(area);
}

export async function requireUser(area?: string): Promise<SessionUser> {
  const u = await currentUser();
  if (!u) redirect("/admin/login");
  if (area && !can(u, area)) redirect("/admin?denied=1");
  return u;
}
