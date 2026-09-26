import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { middleware } from "@/middleware";

describe("locale middleware", () => {
  it("redirects bare paths and keeps a chosen locale", () => {
    const redirect = middleware(new NextRequest("https://gymflow.example/workout", { headers: { "accept-language": "es-MX" } }));
    expect(redirect.headers.get("location")).toBe("https://gymflow.example/es/workout");

    const home = middleware(new NextRequest("https://gymflow.example/"));
    expect(home.headers.get("location")).toBe("https://gymflow.example/en");

    const next = middleware(new NextRequest("https://gymflow.example/ar/gym"));
    expect(next.headers.get("x-middleware-request-x-locale") ?? next.headers.get("x-locale")).toBeTruthy();
  });
});
