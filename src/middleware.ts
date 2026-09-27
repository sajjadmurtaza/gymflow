import { NextResponse, type NextRequest } from "next/server";
import { isLocale, locales, negotiateLocale } from "@/i18n/locales";
import { allowRequest, clientKey, guardHeaders, isProbePath } from "@/lib/request-guard";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const decision = allowRequest(clientKey(request.headers));
  if (!decision.allowed) {
    return new NextResponse("Too many requests", {
      status: 429,
      headers: guardHeaders({ "retry-after": String(decision.retryAfterSeconds) }),
    });
  }
  if (isProbePath(pathname)) {
    return new NextResponse("Not found", { status: 404, headers: guardHeaders() });
  }

  const segment = /^\/([^/]+)/.exec(pathname)?.[1] ?? "";

  if (isLocale(segment)) {
    const headers = new Headers(request.headers);
    headers.set("x-locale", segment);
    headers.set("x-pathname", pathname);
    return NextResponse.next({ request: { headers } });
  }

  const preferred = negotiateLocale(request.headers.get("accept-language"));
  const url = request.nextUrl.clone();
  url.pathname = pathname === "/" ? `/${preferred}` : `/${preferred}${pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next|api|favicon.ico|manifest.webmanifest|icon-.*|sitemap.xml|robots.txt|equipment/|day/).*)"],
};

export const supportedLocales = locales;
