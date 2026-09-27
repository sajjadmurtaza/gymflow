import { describe, expect, it } from "vitest";
import {
  DEFAULT_WINDOWS,
  MOVE_PLAN,
  bedtimeMinutes,
  completedChecks,
  dayKey,
  dayPart,
  greetPart,
  greetTone,
  solarMinutes,
  daySignal,
  moveCopyKey,
  moveForTraining,
  moveVisual,
  planByKind,
  pointPercent,
  presence,
  recentDayKeys,
  sessionLeft,
  trainingFocus,
} from "@/services/day";

describe("daily layer", () => {
  it("picks movement from today's training, not a fixed rotation", () => {
    const sunday = new Date(2026, 8, 27);
    const monday = new Date(2026, 8, 28);
    expect(trainingFocus(["chest"], true, true)).toBe("done");
    expect(trainingFocus(["chest"], false, false)).toBe("recovery");
    expect(trainingFocus(["quads"], false, true)).toBe("lower");
    expect(trainingFocus(["chest", "triceps"], false, true)).toBe("upper");
    expect(trainingFocus(["chest", "quads"], false, true)).toBe("recovery");
    expect(trainingFocus(["abs"], false, true)).toBe("recovery");
    const upper = moveForTraining("upper", sunday);
    const upperNext = moveForTraining("upper", monday);
    expect(["hip", "walk5"]).toContain(upper.kind);
    expect(["hip", "walk5"]).toContain(upperNext.kind);
    expect(upperNext.kind).not.toBe(upper.kind);
    const lower = moveForTraining("lower", sunday);
    expect(["shoulder", "walk5"]).toContain(lower.kind);
    expect(["walk10", "stretch"]).toContain(moveForTraining("recovery", sunday).kind);
    expect(moveForTraining("done", sunday).kind).toBe("stretch");
    expect(moveForTraining("done", monday).kind).toBe("stretch");
    expect(moveForTraining("upper", sunday, "sedentary").kind).toBe("walk10");
    expect(moveForTraining("lower", sunday, "light").kind).toBe("walk5");
    expect(moveForTraining("recovery", sunday, "extreme").kind).toBe("stretch");
    expect(moveForTraining("upper", sunday, "very").kind).toBe("hip");
    expect(moveForTraining("recovery", sunday, "very").kind).toBe("stretch");
    expect(moveForTraining("lower", sunday, "moderate").kind).toBe(lower.kind);
    expect(planByKind("plank").seconds).toBe(180);
    expect(pointPercent(0, 10)).toBe(0);
    expect(pointPercent(-4, 10)).toBe(0);
    expect(pointPercent(Number.NaN, 10)).toBe(0);
    expect(pointPercent(3, 0)).toBe(0);
    expect(pointPercent(3, Number.NaN)).toBe(0);
    expect(pointPercent(1, 3)).toBe(33);
    expect(pointPercent(8, 4)).toBe(100);
    expect(moveVisual("walk5")).toEqual({ picture: "walk" });
    expect(moveVisual("walk10")).toEqual({ picture: "walk" });
    expect(moveVisual("plank")).toEqual({ picture: "plank" });
    expect(moveVisual("side")).toEqual({ picture: "plank" });
    expect(moveVisual("wall")).toEqual({ picture: "plank" });
    expect(moveVisual("squat")).toEqual({ gear: "bodyweight" });
    expect(moveVisual("shoulder")).toEqual({ gear: "bodyweight" });
    expect(moveVisual("hip")).toEqual({ gear: "bodyweight" });
    expect(moveVisual("stretch")).toEqual({ gear: "bodyweight" });
    for (const plan of MOVE_PLAN) expect(moveCopyKey(plan.kind).length).toBeGreaterThan(0);
    expect(sessionLeft(1_000, 30, 1_000)).toBe(30_000);
    expect(sessionLeft(1_000, 30, 11_000, { pausedAt: 6_000 })).toBe(25_000);
    expect(sessionLeft(1_000, 30, 16_000, { totalPausedMs: 5_000 })).toBe(20_000);
    expect(dayPart(5)).toBe("morning");
    expect(dayPart(11)).toBe("morning");
    expect(dayPart(12)).toBe("afternoon");
    expect(dayPart(16)).toBe("afternoon");
    expect(dayPart(17)).toBe("afternoon");
    expect(dayPart(18)).toBe("evening");
    expect(dayPart(20)).toBe("evening");
    expect(dayPart(21)).toBe("night");
    expect(dayPart(0)).toBe("night");
    expect(dayPart(4)).toBe("night");
    const tokyo = new Date(2026, 8, 27, 12, 0);
    const solar = solarMinutes(35.68, 139.69, tokyo, 9 * 60);
    expect(solar).not.toBeNull();
    expect(solar!.sunrise).toBeGreaterThan(4 * 60);
    expect(solar!.sunrise).toBeLessThan(7 * 60);
    expect(solar!.sunset).toBeGreaterThan(16 * 60);
    expect(solar!.sunset).toBeLessThan(19 * 60);
    expect(solarMinutes(35.68, 139.69, tokyo)?.sunrise).toBeGreaterThan(0);
    expect(solarMinutes(91, 0, tokyo, 0)).toBeNull();
    expect(solarMinutes(Number.NaN, 0, tokyo, 0)).toBeNull();
    expect(solarMinutes(89, 0, new Date(2026, 11, 21), 0)).toBeNull();
    expect(solarMinutes(89, 0, new Date(2026, 5, 21), 0)).toBeNull();
    expect(solarMinutes(0, 181, tokyo, 0)).toBeNull();
    expect(solarMinutes(-91, 0, tokyo, 0)).toBeNull();
    expect(greetPart("night", 22 * 60, solar)).toBe("night");
    expect(greetPart("afternoon", 12 * 60, null)).toBe("afternoon");
    expect(greetPart("afternoon", solar!.sunset - 20, solar)).toBe("evening");
    expect(greetPart("morning", 8 * 60, solar)).toBe("morning");
    expect(greetTone("night", 22 * 60, null)).toBe("recover");
    expect(greetTone("evening", 18 * 60, null)).toBe("light");
    expect(greetTone("afternoon", 13 * 60, null)).toBe("start");
    expect(greetTone("afternoon", solar!.sunset - 10, solar)).toBe("light");
    expect(greetTone("morning", solar!.sunrise + 30, solar)).toBe("count");
    expect(greetTone("morning", solar!.sunrise - 30, solar)).toBe("ready");
    expect(sessionLeft(1_000, 30, 40_000)).toBe(0);
  });

  it("prompts from configurable windows and does not push water after bedtime", () => {
    expect(bedtimeMinutes("bad")).toBe(22 * 60 + 30);
    expect(bedtimeMinutes("24:00")).toBe(22 * 60 + 30);
    expect(bedtimeMinutes("10:60")).toBe(22 * 60 + 30);
    expect(bedtimeMinutes("22:30")).toBe(22 * 60 + 30);
    const base = { waterMl: 0, goalMl: 2500, bedtime: "22:30", windDown: true };
    expect(daySignal({ ...base, now: new Date(2026, 8, 27, 22, 0) })).toEqual({ id: "wind-down", minutesUntilBed: 30 });
    expect(daySignal({ ...base, now: new Date(2026, 8, 27, 22, 15) })).toEqual({ id: "wind-down", minutesUntilBed: 15 });
    expect(daySignal({ ...base, now: new Date(2026, 8, 27, 21, 30) })?.id).toBe("water-none");
    expect(daySignal({ ...base, now: new Date(2026, 8, 27, 23, 0) })).toBeNull();
    expect(daySignal({ ...base, windDown: false, now: new Date(2026, 8, 27, 22, 0) })?.id).toBe("water-none");
    expect(daySignal({ ...base, now: new Date(2026, 8, 27, 12, 0) })).toBeNull();
    expect(daySignal({ ...base, now: new Date(2026, 8, 27, 13, 0) })?.id).toBe("water-none");
    expect(daySignal({ ...base, waterMl: 100, now: new Date(2026, 8, 27, 14, 0) })).toBeNull();
    expect(daySignal({ ...base, waterMl: 1000, now: new Date(2026, 8, 27, 18, 0) })).toEqual({
      id: "water-half",
      loggedMl: 1000,
      goalMl: 2500,
    });
    expect(daySignal({ ...base, waterMl: 2000, now: new Date(2026, 8, 27, 18, 0) })).toBeNull();
    expect(daySignal({ ...base, waterMl: 1000, now: new Date(2026, 8, 27, 23, 0) })).toBeNull();
    expect(daySignal({ ...base, waterMl: 100, goalMl: 0, windDown: false, now: new Date(2026, 8, 27, 18, 0) })).toBeNull();
    const early = { midday: 10 * 60, evening: 15 * 60, windDownLead: 30 };
    expect(early).not.toEqual(DEFAULT_WINDOWS);
    expect(daySignal({ ...base, windows: early, now: new Date(2026, 8, 27, 10, 0) })?.id).toBe("water-none");
    expect(daySignal({ ...base, windows: early, waterMl: 400, windDown: false, now: new Date(2026, 8, 27, 15, 0) })?.id).toBe(
      "water-half",
    );
  });

  it("counts finished check-ins and marks the recent days that have a record", () => {
    expect(completedChecks({ training: true, water: false, movement: true, mind: false, meals: true, sleep: false })).toBe(3);
    const now = new Date(2026, 8, 27, 9);
    expect(dayKey(now)).toBe("2026-09-27");
    const days = recentDayKeys(now, 3);
    expect(days).toEqual(["2026-09-25", "2026-09-26", "2026-09-27"]);
    expect(presence(days, ["2026-09-26"])).toEqual([false, true, false]);
  });
});