import { NextResponse, type NextRequest } from "next/server";

/**
 * Language routing:
 *  - English is the default and lives at the root:  /training
 *  - Arabic mirrors every page under /ar:            /ar/training
 * Internally both are served by app/(site)/[lang]/...
 */
export function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  if (pathname.startsWith("/admin")) {
    if (pathname !== "/admin/login" && !req.cookies.get("swarm_session")) {
      const url = req.nextUrl.clone();
      url.pathname = "/admin/login";
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  // ?theme=cream|white|classic lets the team preview a colour theme in their own browser (?theme=reset clears it)
  const theme = req.nextUrl.searchParams.get("theme");
  if (theme !== null) {
    const url = req.nextUrl.clone();
    url.searchParams.delete("theme");
    const res = NextResponse.redirect(url);
    if (theme === "cream" || theme === "white" || theme === "classic") res.cookies.set("swarm_theme", theme, { path: "/", maxAge: 60 * 60 * 24 * 30, sameSite: "lax" });
    else res.cookies.delete("swarm_theme");
    return res;
  }

  // ?hero=video|honeycomb previews the top of the homepage in the team's own browser (?hero=reset clears it)
  const hero = req.nextUrl.searchParams.get("hero");
  if (hero !== null) {
    const url = req.nextUrl.clone();
    url.searchParams.delete("hero");
    const res = NextResponse.redirect(url);
    if (hero === "video" || hero === "honeycomb") res.cookies.set("swarm_hero", hero, { path: "/", maxAge: 60 * 60 * 24 * 30, sameSite: "lax" });
    else res.cookies.delete("swarm_hero");
    return res;
  }

  // /en/... is never public — redirect to the clean URL
  if (pathname === "/en" || pathname.startsWith("/en/")) {
    const url = req.nextUrl.clone();
    url.pathname = pathname.slice(3) || "/";
    return NextResponse.redirect(url, 308);
  }

  if (pathname === "/ar" || pathname.startsWith("/ar/")) {
    const res = NextResponse.next();
    res.headers.set("x-lang", "ar");
    return res;
  }

  const url = req.nextUrl.clone();
  url.pathname = "/en" + (pathname === "/" ? "" : pathname);
  url.search = search;
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: [
    "/((?!api|_next|media|brand|img|fonts|favicon|icon|apple-icon|robots.txt|sitemap.xml|llms.txt|llms-full.txt|.*\\.[a-zA-Z0-9]+$).*)",
  ],
};
