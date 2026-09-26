import { afterEach, describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { middleware } from "@/middleware";
import { REQUEST_LIMIT, resetRequestGuard } from "@/lib/request-guard";

afterEach(() => {
  resetRequestGuard();
});

describe("locale middleware", () => {
  it("redirects bare paths and keeps a chosen locale", () => {
    const redirect = middleware(new NextRequest("https://gymflow.example/workout", { headers: { "accept-language": "es-MX" } }));
    expect(redirect.headers.get("location")).toBe("https://gymflow.example/es/workout");

    const home = middleware(new NextRequest("https://gymflow.example/"));
    expect(home.headers.get("location")).toBe("https://gymflow.example/en");

    const next = middleware(new NextRequest("https://gymflow.example/ar/gym"));
    expect(next.headers.get("x-middleware-request-x-locale") ?? next.headers.get("x-locale")).toBeTruthy();
  });

  it("hides scanner paths and stops a request flood", () => {
    const probe = middleware(new NextRequest("https://gymflow.example/.env"));
    expect(probe.status).toBe(404);
    expect(probe.headers.get("x-content-type-options")).toBe("nosniff");

    for (let count = 0; count < REQUEST_LIMIT; count += 1) {
      const allowed = middleware(new NextRequest("https://gymflow.example/en", { headers: { "x-forwarded-for": "203.0.113.5" } }));
      expect(allowed.status).not.toBe(429);
    }
    const limited = middleware(new NextRequest("https://gymflow.example/en", { headers: { "x-forwarded-for": "203.0.113.5" } }));
    expect(limited.status).toBe(429);
    expect(limited.headers.get("retry-after")).toBeTruthy();
  });
});
