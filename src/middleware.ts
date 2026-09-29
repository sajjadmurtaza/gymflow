import { NextResponse, type NextRequest } from "next/server";
import { isLocale, locales, negotiateLocale } from "@/i18n/locales";
import { allowRequest, clientKey, guardHeaders, isProbePath } from "@/lib/request-guard";
import { contentSecurityPolicy } from "@/lib/security-headers";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const decision = allowRequest(clientKey(request.headers));
  if (!decision.allowed) {
    return guarded(
      new NextResponse("Too many requests", {
        status: 429,
        headers: guardHeaders({ "retry-after": String(decision.retryAfterSeconds) }),
      }),
    );
  }
  if (isProbePath(pathname)) {
    return guarded(new NextResponse("Not found", { status: 404, headers: guardHeaders() }));
  }

  const segment = /^\/([^/]+)/.exec(pathname)?.[1] ?? "";

  if (isLocale(segment)) {
    const policy = documentPolicy();
    const headers = new Headers(request.headers);
    headers.set("x-locale", segment);
    headers.set("x-pathname", pathname);
    headers.set("x-nonce", policy.nonce);
    headers.set("Content-Security-Policy", policy.value);
    const response = NextResponse.next({ request: { headers } });
    response.headers.set("Content-Security-Policy", policy.value);
    return response;
  }

  const preferred = negotiateLocale(request.headers.get("accept-language"));
  const url = request.nextUrl.clone();
  url.pathname = pathname === "/" ? `/${preferred}` : `/${preferred}${pathname}`;
  const redirect = NextResponse.redirect(url);
  redirect.headers.set("Content-Security-Policy", documentPolicy().value);
  return redirect;
}

function documentPolicy(): { nonce: string; value: string } {
  const nonce = crypto.randomUUID();
  return { nonce, value: contentSecurityPolicy(nonce, process.env.NODE_ENV === "development") };
}

function guarded(response: NextResponse): NextResponse {
  response.headers.set("Content-Security-Policy", contentSecurityPolicy(null));
  return response;
}

export const config = {
  matcher: ["/((?!_next|api|favicon.ico|manifest.webmanifest|icon-.*|sitemap.xml|robots.txt|equipment/|day/|form/|exercise-guides/).*)"],
};

export const supportedLocales = locales;
