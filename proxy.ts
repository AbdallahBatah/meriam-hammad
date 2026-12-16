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
