import { afterEach, describe, expect, it } from "vitest";
import { ANALYTICS_LIMIT, record, track, type AnalyticsEvent } from "@/lib/analytics";
import { alternatesFor, barePath, documentTitle, localizedUrl, openGraphLocale, sitemapEntries, siteOrigin } from "@/lib/seo";
import { htmlLang, locales } from "@/i18n/locales";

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
    const beacons: string[] = [];
    const windowStub = {};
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
    expect(Object.keys(alternatesFor("/workout"))).toEqual([
      ...locales.map(htmlLang),
      "x-default",
    ]);
    expect(alternatesFor("/gym")["zh-Hans"]).toBe("https://gym.example/zh/gym");
    expect(alternatesFor("/gym")["x-default"]).toBe("https://gym.example/en/gym");
    expect(sitemapEntries()).toHaveLength(locales.length * 6);
    expect(barePath("/")).toBe("");
    expect(barePath("/gym")).toBe("/gym");
    expect(barePath("/ja")).toBe("");
    expect(barePath("/ja/progress")).toBe("/progress");
    const names = {
      metaTitle: "Home",
      gymTitle: "Gym",
      programTitle: "Plan",
      exercisesTitle: "Explore",
      progressTitle: "Progress",
      workoutSession: "Workout",
    };
    expect(documentTitle(names, "")).toBe("Home");
    expect(documentTitle(names, "/gym")).toBe("Gym · GymFlow");
    expect(documentTitle(names, "/program")).toBe("Plan · GymFlow");
    expect(documentTitle(names, "/exercises")).toBe("Explore · GymFlow");
    expect(documentTitle(names, "/progress")).toBe("Progress · GymFlow");
    expect(documentTitle(names, "/workout/monday")).toBe("Workout · GymFlow");
    expect(locales.map(openGraphLocale)).toEqual([
      "en_US",
      "es_ES",
      "fr_FR",
      "de_DE",
      "pt_BR",
      "ja_JP",
      "ko_KR",
      "zh_CN",
      "ar_SA",
      "hi_IN",
      "ur_PK",
    ]);
  });
});
