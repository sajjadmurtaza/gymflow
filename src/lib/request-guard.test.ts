import { afterEach, describe, expect, it } from "vitest";
import {
  REQUEST_LIMIT,
  WINDOW_MS,
  allowRequest,
  clientKey,
  guardHeaders,
  isProbePath,
  resetRequestGuard,
} from "@/lib/request-guard";

afterEach(() => {
  resetRequestGuard();
});

describe("request guard", () => {
  it("names the caller from forwarding headers", () => {
    expect(clientKey(new Headers({ "x-forwarded-for": "203.0.113.5, 10.0.0.1" }))).toBe("203.0.113.5");
    expect(clientKey(new Headers({ "x-forwarded-for": " ", "x-real-ip": "203.0.113.9" }))).toBe("203.0.113.9");
    expect(clientKey(new Headers())).toBe("local");
  });

  it("recognises scanner paths and leaves app paths alone", () => {
    expect(isProbePath("/.env")).toBe(true);
    expect(isProbePath("/.git/config")).toBe(true);
    expect(isProbePath("/wp-admin")).toBe(true);
    expect(isProbePath("/cgi-bin/test")).toBe(true);
    expect(isProbePath("/remote.php")).toBe(true);
    expect(isProbePath("/old.asp")).toBe(true);
    expect(isProbePath("/old.aspx")).toBe(true);
    expect(isProbePath("/en/%2e%2e/secret")).toBe(true);
    expect(isProbePath("/../workout")).toBe(true);
    expect(isProbePath("/en/\0")).toBe(true);
    expect(isProbePath("/en/workout/friday")).toBe(false);
  });

  it("allows a normal visit and blocks the next burst until the window ends", () => {
    for (let count = 0; count < REQUEST_LIMIT; count += 1) {
      expect(allowRequest("203.0.113.5", 1_000).allowed).toBe(true);
    }
    const blocked = allowRequest("203.0.113.5", 1_000);
    expect(blocked.allowed).toBe(false);
    if (!blocked.allowed) expect(blocked.retryAfterSeconds).toBe(60);
    expect(allowRequest("203.0.113.8", 1_000).allowed).toBe(true);
    expect(allowRequest("203.0.113.5", 1_000 + WINDOW_MS).allowed).toBe(true);

    const headers = guardHeaders({ "retry-after": "60" });
    expect(headers.get("retry-after")).toBe("60");
    expect(headers.get("x-frame-options")).toBe("DENY");
    expect(headers.get("cache-control")).toBe("no-store");
  });
});
