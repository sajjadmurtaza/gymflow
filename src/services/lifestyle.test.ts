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
  beginMind,
  beginMove,
  formatSleepMinutes,
  loadMovePrefs,
  loadSleepCheckin,
  meetsSleepBenchmark,
  mindMode,
  nudgeSleep,
  pauseMind,
  pauseMove,
  resumeMind,
  resumeMove,
  saveMovePrefs,
  saveSleepCheckin,
  DEFAULT_MOVE,
  DEFAULT_SLEEP,
  finishMind,
  finishMove,
  finishedToday,
  lifestyleMarks,
  loadFasts,
  loadMeal,
  loadSleep,
  loadWater,
  markWind,
  openMove,
  planFast,
  removeWater,
  saveMeal,
  saveSleep,
  startFast,
  windMarked,
  type FastingSession,
} from "@/services/lifestyle";
import { dayKey } from "@/services/day";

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

  it("keeps movement, breathing, meals, and bedtime on this device", async () => {
    const now = Date.parse("2026-09-27T09:00:00");
    const day = dayKey(new Date(now));
    expect(await loadSleep()).toEqual(DEFAULT_SLEEP);
    expect((await saveSleep({ ...DEFAULT_SLEEP, bedtime: "21:45", lateMeal: true })).bedtime).toBe("21:45");
    const move = await beginMove("plank", 180, now);
    expect((await beginMove("squat", 180, now)).id).toBe(move.id);
    expect(await openMove(now + 2 * 86_400_000)).toBeUndefined();
    expect(await finishedToday("move", now)).toBe(false);
    await finishMove(move.id, now + 180_000);
    expect(await finishedToday("move", now)).toBe(true);
    const mind = await beginMind("box_breathing", now);
    expect((await beginMind("box_breathing", now)).id).toBe(mind.id);
    expect(await finishedToday("mind", now)).toBe(false);
    await finishMind(mind.id, now + 180_000);
    expect(await finishedToday("mind", now)).toBe(true);
    const meal = await saveMeal({ id: day, day, fruit: true, protein: false, goal: true });
    await saveMeal({ id: "2020-01-02", day: "2020-01-02", fruit: false, protein: false, goal: false });
    expect(await loadMeal(day)).toEqual(meal);
    expect(await lifestyleMarks(["2020-01-01"])).toEqual({ move: [], mind: [], meals: [] });
    expect(await windMarked(day)).toBe(false);
    await markWind(day);
    expect(await windMarked(day)).toBe(true);
    const marks = await lifestyleMarks([day, "2020-01-01"]);
    expect(marks.move).toEqual([day]);
    expect(marks.mind).toEqual([day]);
    expect(marks.meals).toEqual([day]);
    const openMoveSession = await beginMove("stretch", 180, now + 1000);
    const withOpen = await lifestyleMarks([day]);
    expect(withOpen.move).toEqual([day]);
    await finishMove(openMoveSession.id, now + 2_000);
    expect(mindMode({})).toBe("relax_breathe");
    expect(mindMode({ mode: "belly_breathing" })).toBe("belly_breathing");
    expect(meetsSleepBenchmark(419)).toBe(false);
    expect(meetsSleepBenchmark(420)).toBe(true);
    expect(formatSleepMinutes(450)).toBe("7h 30m");
    expect(formatSleepMinutes(-4)).toBe("0h 00m");
    expect(nudgeSleep(0, -15)).toBe(0);
    expect(nudgeSleep(16 * 60, 15)).toBe(16 * 60);
    expect(await loadMovePrefs()).toEqual(DEFAULT_MOVE);
    expect((await saveMovePrefs({ ...DEFAULT_MOVE, dailyPlank: true })).dailyPlank).toBe(true);
    const logged = await saveSleepCheckin({ id: day, date: day, durationMinutes: 450, quality: "rested", loggedAt: now });
    expect(await loadSleepCheckin(day)).toEqual(logged);
    const breathing = await beginMind("relax_breathe", now + 3_000);
    await pauseMind("missing", now);
    await pauseMind(mind.id, now);
    await pauseMind(breathing.id, now + 4_000);
    await pauseMind(breathing.id, now + 4_500);
    await resumeMind(breathing.id, now + 3_000);
    await pauseMind(breathing.id, now + 5_000);
    await resumeMind(breathing.id, now + 6_000);
    await resumeMind("missing", now);
    const plank = await beginMove("plank", 150, now + 7_000, 3);
    expect(plank.rounds).toBe(3);
    await pauseMove(plank.id, now + 8_000);
    await pauseMove(plank.id, now + 8_500);
    await resumeMove(plank.id, now + 9_000);
    await finishMove(plank.id, now + 10_000);
    await pauseMove(plank.id, now + 11_000);
    await resumeMove(plank.id, now + 12_000);
    await db.mindfulnessSessions.put({ id: "bare-mind", startedAt: now + 20_000, durationSeconds: 180, pausedAt: now + 21_000 });
    await resumeMind("bare-mind", now + 22_000);
  });
});
