import { NextResponse, type NextRequest } from "next/server";
import { isLocale, locales, negotiateLocale } from "@/i18n/locales";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const segment = pathname.split("/")[1] ?? "";

  if (isLocale(segment)) {
    const headers = new Headers(request.headers);
    headers.set("x-locale", segment);
    return NextResponse.next({ request: { headers } });
  }

  const preferred = negotiateLocale(request.headers.get("accept-language"));
  const url = request.nextUrl.clone();
  url.pathname = pathname === "/" ? `/${preferred}` : `/${preferred}${pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next|api|favicon.ico|manifest.json|icon-.*|sitemap.xml|robots.txt).*)"],
};

export const supportedLocales = locales;
