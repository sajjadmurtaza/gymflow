import { db } from "@/db";
import { dayKey, pointPercent, type MoveKind } from "@/services/day";
import { companionForName, commitCompanionDay, loadCompanionPrefs, summaryFrom } from "@/services/companion";
import { breathPattern, isBreathMode, type BreathMode } from "@/services/phases";
import { plateEnergy } from "@/services/food-guide";
import { loadProfile } from "@/services/storage";
import { elapsedMs, heldElapsedMs, remainingMs } from "@/services/timing";

export const WATER_GOAL_ML = 2500;
export const FAST_SCHEDULES = ["6:18", "8:16", "10:14", "12:12"] as const;
export type FastPreset = (typeof FAST_SCHEDULES)[number];
export type FastSchedule = FastPreset | "custom";
export const FAST_HOUR_MIN = 1;
export const FAST_HOUR_MAX = 23;
export const DEFAULT_FAST_HOURS = 6;

export type WaterEntry = {
  id: string;
  timestamp: number;
  amountMl: number;
};

export type FastingSession = {
  id: string;
  startedAt: number;
  plannedEndAt: number;
  endedAt?: number;
  /** Cancelled rows stay in the log and are left out of today's count. */
  status?: "active" | "completed" | "cancelled";
  cancelledAt?: number;
  type: FastSchedule;
};

export type FastPhase = "fasting" | "eating" | "done";

export function fastHours(type: FastPreset): number {
  return clampFastHours(Number(type.slice(0, type.indexOf(":"))));
}

export function clampFastHours(hours: number): number {
  if (!Number.isFinite(hours)) return DEFAULT_FAST_HOURS;
  return Math.min(FAST_HOUR_MAX, Math.max(FAST_HOUR_MIN, Math.round(hours)));
}

export function presetForHours(hours: number): FastPreset | null {
  const length = clampFastHours(hours);
  return FAST_SCHEDULES.find((schedule) => fastHours(schedule) === length) ?? null;
}

/** Hours this fast actually runs. A custom length is stored in the start and end timestamps. */
export function fastSpanHours(session: Pick<FastingSession, "type" | "startedAt" | "plannedEndAt">): number {
  if (session.type !== "custom") return fastHours(session.type);
  return clampFastHours((session.plannedEndAt - session.startedAt) / 3_600_000);
}

/** Local midnight for the device timezone. Yesterday's water stays in history and leaves today's bottle. */
export function dayStart(now = Date.now()): number {
  const date = new Date(now);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}

export function consumedToday(entries: WaterEntry[], now = Date.now()): number {
  const start = dayStart(now);
  return entries.filter((entry) => entry.timestamp >= start).reduce((sum, entry) => sum + entry.amountMl, 0);
}

export function waterTotalsByDay(entries: WaterEntry[]): Map<string, number> {
  const totals = new Map<string, number>();
  for (const entry of entries) {
    const key = dayKey(new Date(entry.timestamp));
    totals.set(key, (totals.get(key) ?? 0) + entry.amountMl);
  }
  return totals;
}

export function goalDaysReached(entries: WaterEntry[], goalMl = WATER_GOAL_ML): number {
  if (goalMl <= 0) return 0;
  let count = 0;
  for (const total of waterTotalsByDay(entries).values()) {
    if (total >= goalMl) count += 1;
  }
  return count;
}

export function dayWaterRatios(entries: WaterEntry[], days: string[], goalMl = WATER_GOAL_ML): number[] {
  const totals = waterTotalsByDay(entries);
  return days.map((day) => bottleRatio(totals.get(day) ?? 0, goalMl));
}

export function bottleRatio(consumedMl: number, goalMl = WATER_GOAL_ML): number {
  if (goalMl <= 0) return 0;
  return Math.min(1, Math.max(0, consumedMl / goalMl));
}

export function planFast(startedAt: number, type: FastPreset): Pick<FastingSession, "plannedEndAt" | "type"> {
  return { type, plannedEndAt: startedAt + fastHours(type) * 60 * 60 * 1000 };
}

export function planFastHours(startedAt: number, hours: number): Pick<FastingSession, "plannedEndAt" | "type"> {
  const length = clampFastHours(hours);
  return { type: presetForHours(length) ?? "custom", plannedEndAt: startedAt + length * 60 * 60 * 1000 };
}

export function fastingClock(session: FastingSession, now = Date.now()): {
  phase: FastPhase;
  elapsedMs: number;
  remainingMs: number;
  progress: number;
  eatingEndsAt: number;
} {
  const fastMs = session.plannedEndAt - session.startedAt;
  const eatingEndsAt = session.startedAt + 24 * 60 * 60 * 1000;
  if (session.endedAt) {
    return { phase: "done", elapsedMs: session.endedAt - session.startedAt, remainingMs: 0, progress: 1, eatingEndsAt };
  }
  if (now < session.plannedEndAt) {
    const elapsed = elapsedMs(session.startedAt, now);
    return {
      phase: "fasting",
      elapsedMs: elapsed,
      remainingMs: remainingMs(session.plannedEndAt, now),
      progress: fastMs <= 0 ? 0 : elapsed / fastMs,
      eatingEndsAt,
    };
  }
  if (now < eatingEndsAt) {
    const eatingWindow = eatingEndsAt - session.plannedEndAt;
    const intoWindow = elapsedMs(session.plannedEndAt, now);
    return {
      phase: "eating",
      elapsedMs: elapsedMs(session.startedAt, now),
      remainingMs: remainingMs(eatingEndsAt, now),
      progress: Math.min(1, intoWindow / eatingWindow),
      eatingEndsAt,
    };
  }
  return { phase: "done", elapsedMs: elapsedMs(session.startedAt, now), remainingMs: 0, progress: 1, eatingEndsAt };
}

export function fastStage(phase: FastPhase, elapsedMs: number): "early" | "on" | "deep" | "open" {
  if (phase !== "fasting") return "open";
  const hours = elapsedMs / 3_600_000;
  if (hours < 4) return "early";
  if (hours < 12) return "on";
  return "deep";
}

export function formatDuration(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  return [hours, minutes, seconds].map((part) => String(part).padStart(2, "0")).join(":");
}

export function formatLiters(ml: number, digits = 1): string {
  return `${(ml / 1000).toFixed(digits)} L`;
}

export function formatHoursMinutes(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 60_000));
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  return `${hours}h ${String(minutes).padStart(2, "0")}m`;
}

export function timelineMarker(startedAt: number, now: number): number {
  const span = 24 * 60 * 60 * 1000;
  return Math.min(1, Math.max(0, (now - startedAt) / span));
}

export function clockDay(ms: number, now: number): "today" | "yesterday" | "other" {
  const date = new Date(ms);
  const current = new Date(now);
  const previous = new Date(now);
  previous.setDate(previous.getDate() - 1);
  const same = (left: Date, right: Date) =>
    left.getFullYear() === right.getFullYear() && left.getMonth() === right.getMonth() && left.getDate() === right.getDate();
  if (same(date, current)) return "today";
  if (same(date, previous)) return "yesterday";
  return "other";
}

export function formatAmount(ml: number): string {
  if (ml >= 1000) return formatLiters(ml);
  return `${Math.round(ml)} ml`;
}

export async function loadWater(): Promise<WaterEntry[]> {
  return db.waterEntries.orderBy("timestamp").reverse().toArray();
}

/** Glasses inside a local time range. Progress week and today's bottle use this instead of the full log. */
export async function loadWaterSince(start: number, end = Number.MAX_SAFE_INTEGER): Promise<WaterEntry[]> {
  return db.waterEntries.where("timestamp").between(start, end, true, true).toArray();
}

export async function addWater(amountMl: number, now = Date.now()): Promise<void> {
  await db.waterEntries.add({ id: crypto.randomUUID(), timestamp: now, amountMl });
}

export async function removeWater(id: string): Promise<void> {
  await db.waterEntries.delete(id);
}

export async function loadFasts(): Promise<FastingSession[]> {
  return db.fastingSessions.orderBy("startedAt").reverse().toArray();
}

/** Fasts that can still be today's clock or today's finished check-in. Older rows stay in the fasting log. */
export async function loadRecentFasts(now = Date.now()): Promise<FastingSession[]> {
  return db.fastingSessions.where("startedAt").aboveOrEqual(dayStart(now) - 86_400_000).toArray();
}

export async function startFast(type: FastPreset, now = Date.now()): Promise<FastingSession> {
  return startFastHours(fastHours(type), now);
}

export async function startFastHours(hours: number, now = Date.now()): Promise<FastingSession> {
  const session: FastingSession = {
    id: crypto.randomUUID(),
    startedAt: now,
    status: "active",
    ...planFastHours(now, hours),
  };
  await db.fastingSessions.add(session);
  return session;
}

export async function endFast(id: string, now = Date.now()): Promise<void> {
  const row = await db.fastingSessions.get(id);
  if (!row) return;
  await db.fastingSessions.put({ ...row, endedAt: now, status: "completed" });
}

/** Keep the row, mark it cancelled, and leave it out of completed-fast counts. */
export async function cancelFast(id: string, now = Date.now()): Promise<void> {
  const row = await db.fastingSessions.get(id);
  if (!row || row.status === "cancelled") return;
  await db.fastingSessions.put({ ...row, status: "cancelled", endedAt: now, cancelledAt: now });
}

export function activeFast(sessions: FastingSession[], now = Date.now()): FastingSession | null {
  return sessions.find((session) => session.status !== "cancelled" && !session.endedAt && now < session.startedAt + 24 * 60 * 60 * 1000) ?? null;
}

/** A fast counts on the local day it finishes. A fast that is still running does not. */
export function fastCheckedIn(sessions: FastingSession[], now = Date.now()): boolean {
  const start = dayStart(now);
  const end = start + 86_400_000;
  return sessions.some((session) => {
    if (session.status === "cancelled") return false;
    const clock = fastingClock(session, now);
    if (clock.phase !== "done") return false;
    const finishedAt = session.endedAt ?? clock.eatingEndsAt;
    return finishedAt >= start && finishedAt < end;
  });
}

export type MovementSession = {
  id: string;
  kind: MoveKind;
  startedAt: number;
  durationSeconds: number;
  rounds?: number;
  pausedAt?: number;
  totalPausedMs?: number;
  endedAt?: number;
};

export type MindSession = {
  id: string;
  mode?: BreathMode;
  startedAt: number;
  durationSeconds: number;
  pausedAt?: number;
  totalPausedMs?: number;
  endedAt?: number;
};

export type MealCheckin = {
  id: string;
  day: string;
  fruit: boolean;
  protein: boolean;
  goal: boolean;
  eatenKcal?: number;
  /** Foods added today. The calorie number is their estimate. */
  plate?: { foodId: string; portionIndex: number }[];
};

export type AzkarCheckin = {
  id: string;
  day: string;
  morning: boolean;
  evening: boolean;
};

export function azkarDone(entry: AzkarCheckin | null | undefined): boolean {
  return Boolean(entry && (entry.morning || entry.evening));
}

export type SleepPreferences = {
  id: "local";
  bedtime: string;
  windDown: boolean;
  lateMeal: boolean;
  prepareWorkout: boolean;
};

export const DEFAULT_SLEEP: SleepPreferences = {
  id: "local",
  bedtime: "22:30",
  windDown: true,
  lateMeal: true,
  prepareWorkout: true,
};

export const MIND_SECONDS = 180;

export const SLEEP_BENCHMARK_MINUTES = 7 * 60;
export const SLEEP_PRESET_MINUTES = [300, 360, 420, 480, 540] as const;
export type SleepQuality = "restless" | "okay" | "rested";

export type SleepCheckin = {
  id: string;
  date: string;
  durationMinutes: number;
  quality?: SleepQuality;
  loggedAt: number;
};

export type MovePreferences = {
  id: "local";
  dailyMove: boolean;
  dailyPlank: boolean;
};

export const DEFAULT_MOVE: MovePreferences = {
  id: "local",
  dailyMove: true,
  dailyPlank: true,
};

export function meetsSleepBenchmark(minutes: number): boolean {
  return minutes >= SLEEP_BENCHMARK_MINUTES;
}

export function nightsAtSleepBenchmark(entries: Pick<SleepCheckin, "durationMinutes">[]): number {
  return entries.filter((row) => meetsSleepBenchmark(row.durationMinutes)).length;
}

export function formatSleepMinutes(minutes: number): string {
  const total = Math.max(0, Math.round(minutes));
  const hours = Math.floor(total / 60);
  const rest = total % 60;
  return `${hours}h ${String(rest).padStart(2, "0")}m`;
}

export function nudgeSleep(minutes: number, delta: number): number {
  return Math.min(16 * 60, Math.max(0, minutes + delta));
}

export function mindMode(session: Pick<MindSession, "mode">): BreathMode {
  return isBreathMode(session.mode) ? session.mode : "relax_breathe";
}

async function openToday<T extends { startedAt: number; endedAt?: number }>(
  rows: T[],
  now: number,
): Promise<T | undefined> {
  const start = dayStart(now);
  return rows.find((row) => row.startedAt >= start && row.endedAt === undefined);
}

export async function loadSleep(): Promise<SleepPreferences> {
  return (await db.sleepPreferences.get("local")) ?? DEFAULT_SLEEP;
}

export async function saveSleep(next: SleepPreferences): Promise<SleepPreferences> {
  const saved: SleepPreferences = { ...next, id: "local" };
  await db.sleepPreferences.put(saved);
  return saved;
}

export async function openMove(now = Date.now()): Promise<MovementSession | undefined> {
  return openToday(await db.movementSessions.orderBy("startedAt").reverse().toArray(), now);
}

export async function beginMove(kind: MoveKind, seconds: number, now = Date.now(), rounds?: number): Promise<MovementSession> {
  const existing = await openMove(now);
  if (existing) return existing;
  const session: MovementSession = { id: crypto.randomUUID(), kind, startedAt: now, durationSeconds: seconds, rounds };
  await db.movementSessions.add(session);
  return session;
}

export async function finishMove(id: string, now = Date.now()): Promise<void> {
  const row = await db.movementSessions.get(id);
  if (!row || row.endedAt) return;
  const openPause = row.pausedAt ? Math.max(0, now - row.pausedAt) : 0;
  await db.movementSessions.put({
    ...row,
    endedAt: now,
    pausedAt: undefined,
    totalPausedMs: (row.totalPausedMs ?? 0) + openPause,
  });
}

export async function openMind(now = Date.now()): Promise<MindSession | undefined> {
  return openToday(await db.mindfulnessSessions.orderBy("startedAt").reverse().toArray(), now);
}

export async function beginMind(mode: BreathMode = "relax_breathe", now = Date.now(), durationSeconds?: number): Promise<MindSession> {
  const existing = await openMind(now);
  if (existing) return existing;
  const pattern = breathPattern(mode);
  const session: MindSession = {
    id: crypto.randomUUID(),
    mode,
    startedAt: now,
    durationSeconds: durationSeconds ?? Math.round(pattern.durationMs / 1000),
    totalPausedMs: 0,
  };
  await db.mindfulnessSessions.add(session);
  return session;
}

export async function pauseMind(id: string, now = Date.now()): Promise<void> {
  const row = await db.mindfulnessSessions.get(id);
  if (!row || row.endedAt || row.pausedAt !== undefined) return;
  await db.mindfulnessSessions.put({ ...row, pausedAt: now });
}

export async function resumeMind(id: string, now = Date.now()): Promise<void> {
  const row = await db.mindfulnessSessions.get(id);
  if (!row?.pausedAt) return;
  await db.mindfulnessSessions.put({
    ...row,
    pausedAt: undefined,
    totalPausedMs: (row.totalPausedMs ?? 0) + Math.max(0, now - row.pausedAt),
  });
}

export async function pauseMove(id: string, now = Date.now()): Promise<void> {
  const row = await db.movementSessions.get(id);
  if (!row || row.endedAt || row.pausedAt !== undefined) return;
  await db.movementSessions.put({ ...row, pausedAt: now });
}

export async function resumeMove(id: string, now = Date.now()): Promise<void> {
  const row = await db.movementSessions.get(id);
  if (!row?.pausedAt) return;
  await db.movementSessions.put({
    ...row,
    pausedAt: undefined,
    totalPausedMs: (row.totalPausedMs ?? 0) + Math.max(0, now - row.pausedAt),
  });
}

export async function finishMind(id: string, now = Date.now()): Promise<void> {
  const row = await db.mindfulnessSessions.get(id);
  if (!row || row.endedAt) return;
  const openPause = row.pausedAt ? Math.max(0, now - row.pausedAt) : 0;
  await db.mindfulnessSessions.put({
    ...row,
    endedAt: now,
    pausedAt: undefined,
    totalPausedMs: (row.totalPausedMs ?? 0) + openPause,
  });
}

export async function loadMeal(day: string): Promise<MealCheckin | undefined> {
  return db.mealCheckins.get(day);
}

export async function saveMeal(entry: MealCheckin): Promise<MealCheckin> {
  await db.mealCheckins.put(entry);
  return entry;
}

export async function loadAzkar(day: string): Promise<AzkarCheckin | undefined> {
  return db.azkarCheckins.get(day);
}

export async function saveAzkar(entry: AzkarCheckin): Promise<AzkarCheckin> {
  await db.azkarCheckins.put(entry);
  return entry;
}

/** One number for calories already eaten today. Blank clears it and leaves the meal check-in alone. */
export async function saveEatenKcal(day: string, kcal: number | null): Promise<number | null> {
  const current = await loadMeal(day);
  if (kcal === null || !Number.isFinite(kcal)) {
    if (!current) return null;
    if (!current.fruit && !current.protein && !current.goal) {
      await db.mealCheckins.delete(current.id);
      return null;
    }
    const next = { ...current };
    delete next.eatenKcal;
    delete next.plate;
    await db.mealCheckins.put(next);
    return null;
  }
  const eatenKcal = Math.max(0, Math.round(kcal));
  const next = {
    id: current?.id ?? day,
    day,
    fruit: current?.fruit ?? false,
    protein: current?.protein ?? false,
    goal: current?.goal ?? false,
    eatenKcal,
    ...(current?.plate?.length ? { plate: current.plate } : {}),
  };
  await db.mealCheckins.put(next);
  return eatenKcal;
}

/** Remember the foods added today and the calorie estimate they add up to. */
export async function saveTodayFoods(day: string, lines: { foodId: string; portionIndex: number }[]): Promise<number | null> {
  const current = await loadMeal(day);
  if (lines.length === 0) {
    if (!current) return null;
    if (!current.fruit && !current.protein && !current.goal) {
      await db.mealCheckins.delete(current.id);
      return null;
    }
    const next = { ...current };
    delete next.eatenKcal;
    delete next.plate;
    await db.mealCheckins.put(next);
    return null;
  }
  const previousPlate = plateEnergy(current?.plate ?? []).kcal;
  const kept = Math.max(0, (current?.eatenKcal ?? previousPlate) - previousPlate);
  const eatenKcal = plateEnergy(lines).kcal + kept;
  await db.mealCheckins.put({
    id: current?.id ?? day,
    day,
    fruit: current?.fruit ?? false,
    protein: current?.protein ?? false,
    goal: current?.goal ?? false,
    eatenKcal,
    plate: lines,
  });
  return eatenKcal;
}

export async function windMarked(day: string): Promise<boolean> {
  return Boolean(await db.windDownMarks.get(day));
}

export async function markWind(day: string): Promise<void> {
  await db.windDownMarks.put({ id: day });
}

export async function loadMovePrefs(): Promise<MovePreferences> {
  return (await db.movePreferences.get("local")) ?? DEFAULT_MOVE;
}

export async function saveMovePrefs(next: MovePreferences): Promise<MovePreferences> {
  const saved: MovePreferences = { ...next, id: "local" };
  await db.movePreferences.put(saved);
  return saved;
}

export async function loadSleepCheckin(day: string): Promise<SleepCheckin | undefined> {
  return db.sleepCheckins.get(day);
}

export async function saveSleepCheckin(entry: SleepCheckin): Promise<SleepCheckin> {
  await db.sleepCheckins.put(entry);
  return entry;
}

const WALK_KINDS = ["walk5", "walk10"] as const;
const PLANK_KINDS = ["plank"] as const;

type TimedRow = {
  kind?: MoveKind;
  startedAt: number;
  durationSeconds: number;
  endedAt?: number;
  pausedAt?: number;
  totalPausedMs?: number;
};

export type DayPoints = {
  water: number;
  sleep: number;
  fast: number;
  walk: number;
  plank: number;
  mind: number;
  meals: number;
};

/** Highest point reached today for these sessions. A finished session is 100, and pause time stays out. */
export function activityPoint(rows: TimedRow[], now: number, kinds?: readonly MoveKind[]): number {
  const start = dayStart(now);
  const today = rows.filter(
    (row) => row.startedAt >= start && (kinds === undefined || (row.kind !== undefined && kinds.includes(row.kind))),
  );
  if (today.length === 0) return 0;
  return Math.max(
    ...today.map((row) =>
      row.endedAt !== undefined ? 100 : pointPercent(heldElapsedMs(row.startedAt, now, row), row.durationSeconds * 1000),
    ),
  );
}

/** Percents for today, derived from the records already saved. Nothing here is stored twice. */
export function buildDayPoints(input: {
  now: number;
  waterMl: number;
  waterGoalMl?: number;
  sleepMinutes?: number;
  fasts: FastingSession[];
  moves: MovementSession[];
  minds: MindSession[];
  mealLogged: boolean;
}): DayPoints {
  const current = activeFast(input.fasts, input.now);
  const fast = fastCheckedIn(input.fasts, input.now)
    ? 100
    : current
      ? pointPercent(fastingClock(current, input.now).progress, 1)
      : 0;
  return {
    water: pointPercent(input.waterMl, input.waterGoalMl ?? WATER_GOAL_ML),
    sleep: input.sleepMinutes === undefined ? 0 : pointPercent(input.sleepMinutes, SLEEP_BENCHMARK_MINUTES),
    fast,
    walk: activityPoint(input.moves, input.now, WALK_KINDS),
    plank: activityPoint(input.moves, input.now, PLANK_KINDS),
    mind: activityPoint(input.minds, input.now),
    meals: input.mealLogged ? 100 : 0,
  };
}

export async function loadMoveRows(): Promise<MovementSession[]> {
  return db.movementSessions.toArray();
}

export async function loadMindRows(): Promise<MindSession[]> {
  return db.mindfulnessSessions.toArray();
}

export async function loadMoveSince(start: number): Promise<MovementSession[]> {
  return db.movementSessions.where("startedAt").aboveOrEqual(start).toArray();
}

export async function loadMindSince(start: number): Promise<MindSession[]> {
  return db.mindfulnessSessions.where("startedAt").aboveOrEqual(start).toArray();
}

export async function loadDayPoints(now = Date.now()): Promise<DayPoints> {
  const date = dayKey(new Date(now));
  const start = dayStart(now);
  const [water, fasts, sleep, moves, minds, meal] = await Promise.all([
    loadWaterSince(start),
    loadRecentFasts(now),
    loadSleepCheckin(date),
    loadMoveSince(start),
    loadMindSince(start),
    loadMeal(date),
  ]);
  return buildDayPoints({
    now,
    waterMl: consumedToday(water, now),
    sleepMinutes: sleep?.durationMinutes,
    fasts,
    moves,
    minds,
    mealLogged: Boolean(meal && (meal.fruit || meal.protein || meal.goal)),
  });
}

export async function dayChecks(now = Date.now()): Promise<{ done: number; total: number }> {
  const date = dayKey(new Date(now));
  const start = dayStart(now);
  const [prefs, water, movement, mind, meal, sleep, fasts, azkar, profile] = await Promise.all([
    loadCompanionPrefs(),
    loadWaterSince(start),
    finishedToday("move", now),
    finishedToday("mind", now),
    loadMeal(date),
    loadSleepCheckin(date),
    loadRecentFasts(now),
    loadAzkar(date),
    loadProfile(),
  ]);
  const summary = summaryFrom(date, companionForName(prefs, profile?.name, profile?.muslim), {
    water: consumedToday(water, now) >= WATER_GOAL_ML,
    move: movement,
    mind,
    meals: Boolean(meal && (meal.fruit || meal.protein || meal.goal)),
    sleep: Boolean(sleep),
    fast: fastCheckedIn(fasts, now),
    azkar: azkarDone(azkar),
  });
  await commitCompanionDay(summary);
  return { done: summary.completedCount, total: summary.enabledCount };
}

export async function finishedToday(kind: "move" | "mind", now = Date.now()): Promise<boolean> {
  const start = dayStart(now);
  const rows =
    kind === "move"
      ? await db.movementSessions.where("startedAt").aboveOrEqual(start).toArray()
      : await db.mindfulnessSessions.where("startedAt").aboveOrEqual(start).toArray();
  return rows.some((row) => row.startedAt >= start && row.endedAt !== undefined);
}

export async function lifestyleMarks(days: string[]): Promise<{
  move: string[];
  mind: string[];
  meals: string[];
  sleep: string[];
  sleepMet: string[];
  benchmarkNights: number;
}> {
  const wanted = new Set(days);
  const moves = await db.movementSessions.toArray();
  const minds = await db.mindfulnessSessions.toArray();
  const meals = await db.mealCheckins.toArray();
  const sleep = await db.sleepCheckins.toArray();
  return {
    move: [...new Set(moves.filter((row) => row.endedAt !== undefined && wanted.has(dayKey(new Date(row.startedAt)))).map((row) => dayKey(new Date(row.startedAt))))],
    mind: [...new Set(minds.filter((row) => row.endedAt !== undefined && wanted.has(dayKey(new Date(row.startedAt)))).map((row) => dayKey(new Date(row.startedAt))))],
    meals: meals.filter((row) => wanted.has(row.day) && (row.fruit || row.protein || row.goal)).map((row) => row.day),
    sleep: sleep.filter((row) => wanted.has(row.id)).map((row) => row.id),
    sleepMet: sleep.filter((row) => wanted.has(row.id) && meetsSleepBenchmark(row.durationMinutes)).map((row) => row.id),
    benchmarkNights: nightsAtSleepBenchmark(sleep),
  };
}
