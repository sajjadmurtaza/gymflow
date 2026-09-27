import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { middleware } from "@/middleware";
import { contentSecurityPolicy } from "@/lib/security-headers";
import { REQUEST_LIMIT, resetRequestGuard } from "@/lib/request-guard";

afterEach(() => {
  resetRequestGuard();
});

describe("locale middleware", () => {
  it("redirects bare paths and keeps a chosen locale", () => {
    const redirect = middleware(new NextRequest("https://gymflow.example/workout", { headers: { "accept-language": "es-MX" } }));
    expect(redirect.headers.get("location")).toBe("https://gymflow.example/es/workout");
    expect(redirect.headers.get("content-security-policy")).toContain("nonce-");
    expect(contentSecurityPolicy("abc", true)).toContain("unsafe-eval");
    expect(contentSecurityPolicy("abc", false)).toContain("upgrade-insecure-requests");
    expect(contentSecurityPolicy(null)).toContain("script-src 'none'");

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
    expect(limited.headers.get("content-security-policy")).toContain("script-src 'none'");
    expect(probe.headers.get("content-security-policy")).toContain("script-src 'none'");

    const dev = process.env.NODE_ENV ?? "test";
    vi.stubEnv("NODE_ENV", "development");
    const developing = middleware(new NextRequest("https://gymflow.example/en"));
    expect(developing.headers.get("content-security-policy")).toContain("unsafe-eval");
    vi.stubEnv("NODE_ENV", dev);

    const kept = middleware(new NextRequest("https://gymflow.example/en"));
    const policy = kept.headers.get("content-security-policy") ?? "";
    expect(policy).toContain("default-src 'self'");
    expect(policy).toContain("upgrade-insecure-requests");
    expect(policy).not.toContain("unsafe-eval");
  });
});
