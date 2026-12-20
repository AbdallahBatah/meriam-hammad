import type { NextConfig } from "next";

/**
 * Next.js 16 blocks its dev-mode JavaScript for any hostname other than localhost.
 * Replit serves the workspace preview on *.replit.dev / *.repl.co, so those must be allowed,
 * otherwise the page renders but none of the client code (bee, cube, menus, chat) runs.
 * Extra hostnames can be added with ALLOWED_DEV_ORIGINS="a.com,*.b.com".
 */
const extraOrigins = (process.env.ALLOWED_DEV_ORIGINS || "").split(",").map((s) => s.trim()).filter(Boolean);
if (process.env.REPLIT_DEV_DOMAIN) extraOrigins.push(process.env.REPLIT_DEV_DOMAIN);

const nextConfig: NextConfig = {
  serverExternalPackages: ["@electric-sql/pglite", "sharp", "pg", "exceljs", "nodemailer"],
  poweredByHeader: false,
  images: { unoptimized: true },
  allowedDevOrigins: [
    "replit.dev", "**.replit.dev",
    "repl.co", "**.repl.co",
    "replit.app", "**.replit.app",
    "replit.com", "**.replit.com",
    ...extraOrigins,
  ],
  async redirects() {
    // pages merged in the December 2026 navigation update
    const moves: Array<[string, string]> = [["/training", "/b-school"], ["/bees-school", "/b-school"], ["/workshops-events", "/workshop"]];
    return moves.flatMap(([from, to]) => [
      { source: from, destination: to, permanent: true },
      { source: "/ar" + from, destination: "/ar" + to, permanent: true },
      { source: "/en" + from, destination: to, permanent: true },
    ]);
  },
  experimental: { serverActions: { bodySizeLimit: "12mb", allowedOrigins: ["**.replit.dev", "**.repl.co", "**.replit.app"] } },
};

export default nextConfig;
