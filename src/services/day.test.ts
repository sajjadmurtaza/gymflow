import { describe, expect, it } from "vitest";
import {
  DEFAULT_WINDOWS,
  MOVE_PLAN,
  bedtimeMinutes,
  completedChecks,
  dayKey,
  daySignal,
  moveCopyKey,
  moveForTraining,
  planByKind,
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
    expect(planByKind("plank").seconds).toBe(180);
    for (const plan of MOVE_PLAN) expect(moveCopyKey(plan.kind).length).toBeGreaterThan(0);
    expect(sessionLeft(1_000, 30, 1_000)).toBe(30_000);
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