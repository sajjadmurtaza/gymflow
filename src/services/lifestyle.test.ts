import "fake-indexeddb/auto";
import { describe, expect, it } from "vitest";
import { db } from "@/db";
import { DEFAULT_COMPANION, loadCompanionPrefs, saveCompanionPrefs } from "@/services/companion";
import { saveProfile } from "@/services/storage";
import type { UserProfile } from "@/types";

const ALL_COMPANION = { ...DEFAULT_COMPANION, azkar: true };

async function unlockAzkar(name = "Sajjad") {
  const now = new Date();
  const profile: UserProfile = {
    id: "local-user",
    name,
    goal: "muscle_gain",
    experience: "beginner",
    daysPerWeek: 3,
    sessionDurationMinutes: 45,
    trainingPreference: "machines",
    bodyFocus: "balanced",
    excludedExercises: [],
    limitations: [],
    muslim: true,
    createdAt: now,
    updatedAt: now,
  };
  await saveProfile(profile);
  await saveCompanionPrefs(ALL_COMPANION);
}
import {
  WATER_GOAL_ML,
  activeFast,
  addWater,
  bottleRatio,
  consumedToday,
  dayChecks,
  dayStart,
  dayWaterRatios,
  goalDaysReached,
  endFast,
  fastingClock,
  fastStage,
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
  nightsAtSleepBenchmark,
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
  fastCheckedIn,
  finishedToday,
  lifestyleMarks,
  buildDayPoints,
  loadDayPoints,
  loadMindRows,
  loadMoveRows,
  loadFasts,
  azkarDone,
  loadAzkar,
  loadMeal,
  loadSleep,
  saveAzkar,
  loadWater,
  loadWaterSince,
  loadRecentFasts,
  markWind,
  openMove,
  clampFastHours,
  planFast,
  planFastHours,
  fastSpanHours,
  removeWater,
  saveMeal,
  saveEatenKcal,
  saveTodayFoods,
  saveSleep,
  startFast,
  windMarked,
  type FastingSession,
} from "@/services/lifestyle";
import { dayKey } from "@/services/day";
import { DEFAULT_ROUTINE } from "@/services/routine";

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

  it("starts the bottle again at local midnight and counts days that reached the goal", () => {
    const morning = new Date(2026, 8, 27, 0, 30).getTime();
    const yesterday = new Date(2026, 8, 26, 23, 0).getTime();
    const partial = [
      { id: "late", timestamp: yesterday, amountMl: 2500 },
      { id: "now", timestamp: morning, amountMl: 500 },
    ];
    expect(dayStart(morning)).toBe(new Date(2026, 8, 27).getTime());
    expect(consumedToday(partial, morning)).toBe(500);
    expect(goalDaysReached(partial)).toBe(1);
    expect(goalDaysReached(partial, 0)).toBe(0);
    expect(dayWaterRatios(partial, ["2026-09-25", "2026-09-26", "2026-09-27"])).toEqual([0, 1, 0.2]);
    expect(dayWaterRatios(partial, ["2026-09-27"], 0)).toEqual([0]);
    const full = [...partial, { id: "more", timestamp: morning + 1000, amountMl: 2000 }];
    expect(goalDaysReached(full)).toBe(2);
  });

  it("keeps the fasting clock on timestamps", () => {
    const startedAt = Date.parse("2026-09-26T20:00:00");
    const session: FastingSession = { id: "fast", startedAt, ...planFastHours(startedAt, 16) };
    expect(planFast(startedAt, "12:12").plannedEndAt).toBe(startedAt + 12 * 3600_000);
    expect(planFast(startedAt, "6:18").plannedEndAt).toBe(startedAt + 6 * 3600_000);
    expect(planFastHours(startedAt, 6)).toEqual({ type: "6:18", plannedEndAt: startedAt + 6 * 3600_000 });
    expect(planFastHours(startedAt, 8).type).toBe("8:16");
    expect(planFastHours(startedAt, 10).type).toBe("10:14");
    expect(planFastHours(startedAt, 4)).toEqual({ type: "custom", plannedEndAt: startedAt + 4 * 3600_000 });
    expect(planFastHours(startedAt, 16)).toEqual({ type: "custom", plannedEndAt: startedAt + 16 * 3600_000 });
    expect(planFastHours(startedAt, 0).plannedEndAt).toBe(startedAt + 3600_000);
    expect(planFastHours(startedAt, 40).plannedEndAt).toBe(startedAt + 23 * 3600_000);
    expect(clampFastHours(Number.NaN)).toBe(6);
    expect(fastSpanHours({ type: "12:12", startedAt, plannedEndAt: startedAt })).toBe(12);
    expect(fastSpanHours({ type: "custom", startedAt, plannedEndAt: startedAt + 16 * 3600_000 })).toBe(16);
    expect(fastSpanHours({ type: "custom", startedAt, plannedEndAt: startedAt + 4 * 3600_000 })).toBe(4);
    const mid = fastingClock(session, startedAt + 11 * 3600_000 + 18 * 60_000);
    expect(mid.phase).toBe("fasting");
    expect(fastStage("fasting", 2 * 3600_000)).toBe("early");
    expect(fastStage("fasting", 6 * 3600_000)).toBe("on");
    expect(fastStage("fasting", 13 * 3600_000)).toBe("deep");
    expect(fastStage("eating", 0)).toBe("open");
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
    await addWater(500, before - 3 * 86_400_000);
    await addWater(250, before);
    expect(await loadWaterSince(before - 1000)).toEqual([expect.objectContaining({ amountMl: 250 })]);
    const water = await loadWater();
    expect(water).toHaveLength(2);
    await removeWater(water[0]!.id);
    await removeWater(water[1]!.id);
    expect(await loadWater()).toEqual([]);

    const session = await startFast("12:12", before);
    expect((await loadRecentFasts(before)).some((row) => row.id === session.id)).toBe(true);
    expect(await activeFast(await loadFasts(), before)?.id).toBe(session.id);
    expect(activeFast([], before)).toBeNull();
    expect(activeFast([{ ...session, startedAt: before - 25 * 3600_000, plannedEndAt: before }], before)).toBeNull();
    await endFast(session.id, before + 1000);
    await endFast("missing-fast", before + 1000);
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
    expect((await beginMind("relax_breathe", now + 1_000, 90)).durationSeconds).toBe(90);
    const meal = await saveMeal({ id: day, day, fruit: true, protein: false, goal: true });
    await saveMeal({ id: "2020-01-02", day: "2020-01-02", fruit: false, protein: false, goal: false });
    expect(await loadMeal(day)).toEqual(meal);
    expect(azkarDone(undefined)).toBe(false);
    const azkar = await saveAzkar({ id: day, day, morning: true, evening: false });
    expect(await loadAzkar(day)).toEqual(azkar);
    expect(azkarDone(azkar)).toBe(true);
    expect(await lifestyleMarks(["2020-01-01"])).toEqual({ move: [], mind: [], meals: [], sleep: [], sleepMet: [], benchmarkNights: 0 });
    expect(await windMarked(day)).toBe(false);
    await markWind(day);
    expect(await windMarked(day)).toBe(true);
    await saveSleepCheckin({ id: day, date: day, durationMinutes: 420, loggedAt: now });
    await saveSleepCheckin({ id: "2020-01-01", date: "2020-01-01", durationMinutes: 300, loggedAt: now });
    const marks = await lifestyleMarks([day, "2020-01-01"]);
    expect(marks.move).toEqual([day]);
    expect(marks.mind).toEqual([day]);
    expect(marks.meals).toEqual([day]);
    expect(marks.sleep.sort()).toEqual(["2020-01-01", day].sort());
    expect(marks.sleepMet).toEqual([day]);
    expect(marks.benchmarkNights).toBe(1);
    const openMoveSession = await beginMove("stretch", 180, now + 1000);
    const withOpen = await lifestyleMarks([day]);
    expect(withOpen.move).toEqual([day]);
    await finishMove(openMoveSession.id, now + 2_000);
    expect(mindMode({})).toBe("relax_breathe");
    expect(mindMode({ mode: "belly_breathing" })).toBe("belly_breathing");
    expect(meetsSleepBenchmark(419)).toBe(false);
    expect(meetsSleepBenchmark(420)).toBe(true);
    expect(nightsAtSleepBenchmark([{ durationMinutes: 419 }, { durationMinutes: 420 }])).toBe(1);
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
    await finishMove("missing", now);
    await finishMove(plank.id, now + 10_500);
    const pausedWalk = await beginMove("walk5", 300, now + 30_000);
    await pauseMove(pausedWalk.id, now + 31_000);
    await finishMove(pausedWalk.id, now + 33_000);
    expect(await db.movementSessions.get(pausedWalk.id)).toMatchObject({ endedAt: now + 33_000, totalPausedMs: 2_000 });
    await pauseMind(breathing.id, now + 40_000);
    await finishMind("missing", now);
    await finishMind(breathing.id, now + 42_000);
    expect((await db.mindfulnessSessions.get(breathing.id))?.totalPausedMs).toBeGreaterThan(0);
    await finishMind(breathing.id, now + 43_000);
    await pauseMove(plank.id, now + 11_000);
    await resumeMove(plank.id, now + 12_000);
    await db.mindfulnessSessions.put({ id: "bare-mind", startedAt: now + 20_000, durationSeconds: 180, pausedAt: now + 21_000 });
    await finishMind("bare-mind", now + 22_000);
    expect((await db.mindfulnessSessions.get("bare-mind"))?.totalPausedMs).toBe(1_000);
    await db.mindfulnessSessions.put({ id: "bare-resume", startedAt: now + 60_000, durationSeconds: 180, pausedAt: now + 61_000 });
    await resumeMind("bare-resume", now + 62_000);
    expect((await db.mindfulnessSessions.get("bare-resume"))?.totalPausedMs).toBe(1_000);
  });

  it("counts a local day from the saved checks", async () => {
    const now = new Date(2031, 0, 2, 10, 0).getTime();
    const day = dayKey(new Date(now));
    await unlockAzkar();
    expect(await dayChecks(now)).toEqual({ done: 0, total: 7 });
    await saveMeal({ id: day, day, fruit: false, protein: false, goal: false });
    expect(await dayChecks(now)).toEqual({ done: 0, total: 7 });
    await saveCompanionPrefs({ ...ALL_COMPANION, meals: true });
    await saveMeal({ id: day, day, fruit: true, protein: false, goal: false });
    await saveSleepCheckin({ id: day, date: day, durationMinutes: 420, loggedAt: now });
    await addWater(WATER_GOAL_ML, now);
    expect(await dayChecks(now)).toEqual({ done: 3, total: 7 });
    await db.fastingSessions.add({ id: "carry", startedAt: now - 20 * 60 * 60 * 1000, plannedEndAt: now + 60 * 60 * 1000, type: "12:12" });
    await dayChecks(now);
    await startFast("12:12", now);
    await dayChecks(now);
    await saveCompanionPrefs({ ...DEFAULT_COMPANION, water: false, move: false, sleep: false, mind: false, meals: false, fast: false, azkar: false });
    expect(await dayChecks(now)).toEqual({ done: 0, total: 0 });
    expect((await loadWater()).length).toBeGreaterThan(0);
  });

  it("starts a new day with companions on, unlocks azkar for Muslim names, and does not count a running fast", async () => {
    await db.delete();
    await db.open();
    const now = new Date(2031, 0, 3, 10, 0).getTime();
    const day = dayKey(new Date(now));
    expect(DEFAULT_MOVE).toMatchObject({ dailyMove: true, dailyPlank: true });
    expect(DEFAULT_ROUTINE).toMatchObject({ enabled: true, starterSeen: false });
    expect(await db.routineTasks.count()).toBe(0);
    expect(await dayChecks(now)).toEqual({ done: 0, total: 6 });

    await saveCompanionPrefs({ ...DEFAULT_COMPANION, mind: false });
    expect(await dayChecks(now)).toEqual({ done: 0, total: 5 });
    await unlockAzkar();
    expect(await dayChecks(now)).toEqual({ done: 0, total: 7 });
    expect(await loadCompanionPrefs()).toEqual(ALL_COMPANION);

    await saveCompanionPrefs({ ...ALL_COMPANION, fast: true });
    await db.fastingSessions.add({ id: "window", startedAt: now - 24 * 60 * 60 * 1000, plannedEndAt: now - 8 * 60 * 60 * 1000, type: "12:12" });
    expect(fastCheckedIn(await loadFasts(), now)).toBe(true);
    await db.fastingSessions.clear();
    await db.fastingSessions.add({ id: "running", startedAt: now - 20 * 60 * 60 * 1000, plannedEndAt: now - 4 * 60 * 60 * 1000, type: "12:12" });
    expect(fastCheckedIn(await loadFasts(), now)).toBe(false);
    expect(await dayChecks(now)).toEqual({ done: 0, total: 7 });

    const started = await startFast("12:12", now);
    expect(await dayChecks(now)).toEqual({ done: 0, total: 7 });
    await endFast(started.id, now + 60_000);
    expect(fastCheckedIn(await loadFasts(), now + 60_000)).toBe(true);
    expect(await dayChecks(now + 60_000)).toEqual({ done: 1, total: 7 });

    const plank = await beginMove("plank", 90, now + 5_000, 3);
    await finishMove(plank.id, now + 6_000);
    expect(await dayChecks(now + 60_000)).toEqual({ done: 2, total: 7 });
    await db.routineTasks.add({
      id: "note",
      title: "Prepare food",
      repeat: "today",
      days: [],
      timeOfDay: "anytime",
      enabled: true,
      createdAt: now,
      day,
    });
    expect(await dayChecks(now + 60_000)).toEqual({ done: 2, total: 7 });

    await saveCompanionPrefs({ ...DEFAULT_COMPANION, water: false, move: false, mind: false, meals: false, sleep: false, fast: false, azkar: false });
    expect(await dayChecks(now + 60_000)).toEqual({ done: 0, total: 0 });
    expect((await loadFasts()).length).toBeGreaterThan(0);
    expect(await loadCompanionPrefs()).toMatchObject({ water: false, mind: false, fast: false });
  });

  it("keeps each saved activity at its own percent", async () => {
    await db.delete();
    await db.open();
    const now = Date.parse("2026-09-27T10:00:00");
    const day = dayKey(new Date(now));
    const empty = buildDayPoints({ now, waterMl: 0, fasts: [], moves: [], minds: [], mealLogged: false });
    expect(empty).toEqual({ water: 0, sleep: 0, fast: 0, walk: 0, plank: 0, mind: 0, meals: 0 });
    expect(buildDayPoints({ now, waterMl: 10, waterGoalMl: 0, fasts: [], moves: [], minds: [], mealLogged: true }).meals).toBe(100);
    const started = now - 2 * 3_600_000;
    const running = buildDayPoints({
      now,
      waterMl: 0,
      fasts: [{ id: "fast", startedAt: started, type: "custom", plannedEndAt: started + 14 * 3_600_000 }],
      moves: [
        { id: "walk", kind: "walk10", startedAt: now - 120_000, durationSeconds: 600 },
        { id: "plank", kind: "plank", startedAt: now - 400_000, durationSeconds: 180, endedAt: now - 200_000 },
        { id: "side", kind: "side", startedAt: now - 30_000, durationSeconds: 180 },
      ],
      minds: [{ id: "mind", startedAt: now - 60_000, durationSeconds: 180, pausedAt: now - 30_000, totalPausedMs: 0 }],
      mealLogged: false,
      sleepMinutes: 210,
    });
    expect(running.walk).toBe(20);
    expect(running.plank).toBe(100);
    expect(running.mind).toBe(17);
    expect(running.sleep).toBe(50);
    expect(running.fast).toBe(14);
    expect(
      buildDayPoints({
        now,
        waterMl: 0,
        fasts: [{ id: "done", startedAt: started, ...planFast(started, "12:12"), endedAt: now - 1000 }],
        moves: [{ id: "zero", kind: "walk5", startedAt: now - 10_000, durationSeconds: 0 }],
        minds: [],
        mealLogged: false,
      }).fast,
    ).toBe(100);

    const plank = await beginMove("plank", 180, now - 400_000, 3);
    await finishMove(plank.id, now - 200_000);
    await beginMove("walk10", 600, now - 120_000);
    const saved = await loadDayPoints(now);
    expect(saved.plank).toBe(100);
    expect(saved.walk).toBe(20);
    expect((await loadMoveRows()).some((row) => row.kind === "walk10")).toBe(true);
    expect(await loadMindRows()).toEqual([]);
    await saveSleepCheckin({ id: day, date: day, durationMinutes: 210, loggedAt: now });
    await addWater(1250, now);
    await saveMeal({ id: day, day, fruit: false, protein: true, goal: false });
    expect((await loadDayPoints(now)).meals).toBe(100);
    await saveMeal({ id: day, day, fruit: false, protein: false, goal: true });
    expect((await loadDayPoints(now)).meals).toBe(100);
    await saveMeal({ id: day, day, fruit: false, protein: false, goal: false });
    expect((await loadDayPoints(now)).meals).toBe(0);
    const logged = await loadDayPoints(now);
    expect(logged.sleep).toBe(50);
    expect(logged.water).toBe(50);
  });

  it("keeps today's calories without marking the meal check-in", async () => {
    const day = "2026-09-27";
    expect(await saveEatenKcal(day, null)).toBeNull();
    expect(await saveEatenKcal(day, Number.NaN)).toBeNull();
    expect(await saveEatenKcal(day, 800.4)).toBe(800);
    expect(await loadMeal(day)).toMatchObject({ eatenKcal: 800, fruit: false, protein: false, goal: false });
    expect((await lifestyleMarks([day])).meals).toEqual([]);
    expect(await saveEatenKcal(day, -20)).toBe(0);
    await saveMeal({ id: day, day, fruit: true, protein: false, goal: false, eatenKcal: 800 });
    expect(await saveEatenKcal(day, null)).toBeNull();
    expect(await loadMeal(day)).toEqual({ id: day, day, fruit: true, protein: false, goal: false });
    expect((await lifestyleMarks([day])).meals).toEqual([day]);
    expect(await saveEatenKcal("2026-09-28", 1200)).toBe(1200);
    expect(await saveEatenKcal("2026-09-28", null)).toBeNull();
    expect(await loadMeal("2026-09-28")).toBeUndefined();
  });

  it("keeps today's foods and their calorie estimate", async () => {
    const day = "2026-09-27";
    expect(await saveTodayFoods(day, [{ foodId: "roti", portionIndex: 1 }])).toBe(200);
    expect(await loadMeal(day)).toMatchObject({ eatenKcal: 200, plate: [{ foodId: "roti", portionIndex: 1 }] });
    expect(await saveEatenKcal(day, 500)).toBe(500);
    expect(await loadMeal(day)).toMatchObject({ eatenKcal: 500, plate: [{ foodId: "roti", portionIndex: 1 }] });
    expect(await saveTodayFoods(day, [
      { foodId: "roti", portionIndex: 1 },
      { foodId: "roti", portionIndex: 1 },
    ])).toBe(700);
    await saveMeal({ id: day, day, fruit: false, protein: false, goal: false, eatenKcal: 200, plate: [{ foodId: "roti", portionIndex: 1 }] });
    expect(await saveTodayFoods(day, [{ foodId: "roti", portionIndex: 1 }])).toBe(200);
    expect(await saveTodayFoods(day, [
      { foodId: "roti", portionIndex: 1 },
      { foodId: "roti", portionIndex: 1 },
    ])).toBe(400);
    await saveMeal({ id: day, day, fruit: true, protein: false, goal: false, eatenKcal: 400, plate: [{ foodId: "roti", portionIndex: 1 }] });
    expect(await saveTodayFoods(day, [])).toBeNull();
    expect(await loadMeal(day)).toEqual({ id: day, day, fruit: true, protein: false, goal: false });
    expect(await saveTodayFoods(day, [{ foodId: "roti", portionIndex: 1 }])).toBe(200);
    expect(await saveTodayFoods(day, [])).toBeNull();
    expect(await loadMeal(day)).toMatchObject({ fruit: true });
    await saveMeal({ id: day, day, fruit: false, protein: false, goal: false, eatenKcal: 200 });
    expect(await saveTodayFoods(day, [])).toBeNull();
    expect(await loadMeal(day)).toBeUndefined();
    expect(await saveTodayFoods("2026-09-29", [])).toBeNull();
    expect(await saveTodayFoods("2026-10-01", [{ foodId: "roti", portionIndex: 1 }])).toBe(200);
    expect(await loadMeal("2026-10-01")).toMatchObject({ id: "2026-10-01", eatenKcal: 200, fruit: false, protein: false, goal: false });
  });
});
