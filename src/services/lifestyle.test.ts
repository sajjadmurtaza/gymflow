import "fake-indexeddb/auto";
import { describe, expect, it } from "vitest";
import { db } from "@/db";
import {
  WATER_GOAL_ML,
  activeFast,
  addWater,
  bottleRatio,
  consumedToday,
  endFast,
  fastingClock,
  formatAmount,
  formatDuration,
  formatHoursMinutes,
  formatLiters,
  timelineMarker,
  clockDay,
  loadFasts,
  loadWater,
  planFast,
  removeWater,
  startFast,
  type FastingSession,
} from "@/services/lifestyle";

describe("lifestyle visuals", () => {
  it("fills the bottle from consumed water and stops at the goal line", () => {
    expect(bottleRatio(0, WATER_GOAL_ML)).toBe(0);
    expect(bottleRatio(-10)).toBe(0);
    expect(bottleRatio(1750)).toBeCloseTo(0.7);
    expect(bottleRatio(3000)).toBe(1);
    expect(bottleRatio(100, 0)).toBe(0);
    expect(formatLiters(2500)).toBe("2.5 L");
    expect(formatAmount(250)).toBe("250 ml");
    expect(formatAmount(1500)).toBe("1.5 L");
    expect(formatDuration(0)).toBe("00:00:00");
    expect(formatDuration(4 * 3600_000 + 42 * 60_000 + 18_000)).toBe("04:42:18");
    expect(formatHoursMinutes(12 * 3600_000 + 18 * 60_000)).toBe("12h 18m");
    expect(formatHoursMinutes(-10)).toBe("0h 00m");
    const started = Date.parse("2026-09-26T20:00:00");
    expect(timelineMarker(started, started - 1000)).toBe(0);
    expect(timelineMarker(started, started + 12 * 3600_000)).toBeCloseTo(0.5);
    expect(timelineMarker(started, started + 30 * 3600_000)).toBe(1);
    expect(clockDay(started, started)).toBe("today");
    expect(clockDay(started, started + 24 * 3600_000)).toBe("yesterday");
    expect(clockDay(started, started + 3 * 24 * 3600_000)).toBe("other");
  });

  it("counts only today's water", () => {
    const now = Date.parse("2026-09-27T15:00:00");
    expect(
      consumedToday(
        [
          { id: "old", timestamp: now - 2 * 24 * 3600_000, amountMl: 500 },
          { id: "now", timestamp: now - 3600_000, amountMl: 250 },
          { id: "later", timestamp: now, amountMl: 500 },
        ],
        now,
      ),
    ).toBe(750);
  });

  it("keeps the fasting clock on timestamps", () => {
    const startedAt = Date.parse("2026-09-26T20:00:00");
    const session: FastingSession = { id: "fast", startedAt, ...planFast(startedAt, "16:8") };
    expect(planFast(startedAt, "12:12").plannedEndAt).toBe(startedAt + 12 * 3600_000);
    expect(planFast(startedAt, "14:10").plannedEndAt).toBe(startedAt + 14 * 3600_000);
    const mid = fastingClock(session, startedAt + 11 * 3600_000 + 18 * 60_000);
    expect(mid.phase).toBe("fasting");
    expect(mid.remainingMs).toBe(4 * 3600_000 + 42 * 60_000);
    expect(fastingClock(session, startedAt - 1000).elapsedMs).toBe(0);

    const broken: FastingSession = { ...session, plannedEndAt: startedAt - 1000 };
    expect(fastingClock(broken, startedAt - 2000).progress).toBe(0);

    const eating = fastingClock(session, session.plannedEndAt + 3600_000);
    expect(eating.phase).toBe("eating");
    expect(eating.remainingMs).toBe(7 * 3600_000);
    expect(eating.progress).toBeCloseTo(1 / 8);

    const finished = fastingClock(session, session.startedAt + 25 * 3600_000);
    expect(finished.phase).toBe("done");
    expect(fastingClock({ ...session, endedAt: startedAt + 60_000 }, session.plannedEndAt).phase).toBe("done");
  });

  it("stores water and fasts in the browser database", async () => {
    await db.waterEntries.clear();
    await db.fastingSessions.clear();
    const before = Date.now();
    await addWater(250, before);
    const water = await loadWater();
    expect(water).toHaveLength(1);
    expect(water[0]?.amountMl).toBe(250);
    await removeWater(water[0]!.id);
    expect(await loadWater()).toEqual([]);

    const session = await startFast("16:8", before);
    expect(await activeFast(await loadFasts(), before)?.id).toBe(session.id);
    expect(activeFast([], before)).toBeNull();
    expect(activeFast([{ ...session, startedAt: before - 25 * 3600_000, plannedEndAt: before }], before)).toBeNull();
    await endFast(session.id, before + 1000);
    expect(activeFast(await loadFasts(), before + 1000)).toBeNull();
  });
});
