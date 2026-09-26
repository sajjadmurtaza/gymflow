import { afterEach, describe, expect, it } from "vitest";
import { ANALYTICS_LIMIT, record, track, type AnalyticsEvent } from "@/lib/analytics";
import { alternatesFor, localizedUrl, sitemapEntries, siteOrigin } from "@/lib/seo";
import { locales } from "@/i18n/locales";

describe("analytics", () => {
  it("keeps the newest events and ignores corrupt storage", () => {
    const writes: string[] = [];
    const sent: string[] = [];
    const stored = record({ name: "workout_started" }, {
      now: () => "2026-09-26T00:00:00.000Z",
      read: () => "not-json",
      write: (value) => writes.push(value),
      send: (body) => sent.push(body),
    });
    expect(stored.at).toBe("2026-09-26T00:00:00.000Z");
    expect(JSON.parse(writes[0]!) ).toHaveLength(1);
    expect(sent).toHaveLength(1);

    const events: AnalyticsEvent[] = Array.from({ length: ANALYTICS_LIMIT + 5 }, (_, index) => ({
      name: "set_completed",
      exerciseId: String(index),
    }));
    let raw = "[]";
    for (const event of events) {
      record(event, {
        now: () => "t",
        read: () => raw,
        write: (value) => {
          raw = value;
        },
      });
    }
    expect(JSON.parse(raw)).toHaveLength(ANALYTICS_LIMIT);

    record({ name: "gym_saved", count: 2 }, {
      now: () => "t",
      read: () => "{\"nope\":true}",
      write: () => undefined,
    });
    expect(track({ name: "page_view", path: "/" })).toBeNull();
    const memory = new Map<string, string>();
    const beacons: string[] = [];
    const windowStub = {
      localStorage: {
        getItem: (key: string) => memory.get(key) ?? null,
        setItem: (key: string, value: string) => memory.set(key, value),
      },
    };
    Object.defineProperty(globalThis, "window", { configurable: true, value: windowStub });
    Object.defineProperty(globalThis, "navigator", {
      configurable: true,
      value: { sendBeacon: (url: string, body: string) => beacons.push(`${url}:${body}`) },
    });
    process.env.NEXT_PUBLIC_ANALYTICS_URL = "https://analytics.example/collect";
    const tracked = track({ name: "workout_started" });
    expect(tracked?.name).toBe("workout_started");
    expect(beacons[0]).toContain("workout_started");
    delete process.env.NEXT_PUBLIC_ANALYTICS_URL;
    expect(track({ name: "gym_saved", count: 1 })?.name).toBe("gym_saved");
    expect(beacons).toHaveLength(1);
  });
});

describe("seo", () => {
  afterEach(() => {
    delete process.env.NEXT_PUBLIC_SITE_URL;
    delete process.env.VERCEL_URL;
  });

  it("builds localized urls and a sitemap", () => {
    expect(siteOrigin()).toBe("http://localhost:3000");
    process.env.VERCEL_URL = "gymflow.vercel.app";
    expect(siteOrigin()).toBe("https://gymflow.vercel.app");
    delete process.env.VERCEL_URL;
    process.env.NEXT_PUBLIC_SITE_URL = "https://gym.example/";
    expect(localizedUrl("ja", "")).toBe("https://gym.example/ja");
    expect(localizedUrl("ja", "/gym")).toBe("https://gym.example/ja/gym");
    expect(Object.keys(alternatesFor("/workout"))).toEqual([...locales]);
    expect(sitemapEntries()).toHaveLength(locales.length * 6);
  });
});
