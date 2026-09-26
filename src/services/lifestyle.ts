import { db } from "@/db";
import { elapsedMs, remainingMs } from "@/services/timing";

export const WATER_GOAL_ML = 2500;
export const FAST_SCHEDULES = ["16:8", "14:10", "12:12"] as const;
export type FastSchedule = (typeof FAST_SCHEDULES)[number];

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
  type: FastSchedule;
};

export type FastPhase = "fasting" | "eating" | "done";

export function fastHours(type: FastSchedule): number {
  if (type === "12:12") return 12;
  if (type === "14:10") return 14;
  return 16;
}

export function dayStart(now = Date.now()): number {
  const date = new Date(now);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}

export function consumedToday(entries: WaterEntry[], now = Date.now()): number {
  const start = dayStart(now);
  return entries.filter((entry) => entry.timestamp >= start).reduce((sum, entry) => sum + entry.amountMl, 0);
}

export function bottleRatio(consumedMl: number, goalMl = WATER_GOAL_ML): number {
  if (goalMl <= 0) return 0;
  return Math.min(1, Math.max(0, consumedMl / goalMl));
}

export function planFast(startedAt: number, type: FastSchedule): Pick<FastingSession, "plannedEndAt" | "type"> {
  return { type, plannedEndAt: startedAt + fastHours(type) * 60 * 60 * 1000 };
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

export async function addWater(amountMl: number, now = Date.now()): Promise<void> {
  await db.waterEntries.add({ id: crypto.randomUUID(), timestamp: now, amountMl });
}

export async function removeWater(id: string): Promise<void> {
  await db.waterEntries.delete(id);
}

export async function loadFasts(): Promise<FastingSession[]> {
  return db.fastingSessions.orderBy("startedAt").reverse().toArray();
}

export async function startFast(type: FastSchedule, now = Date.now()): Promise<FastingSession> {
  const session: FastingSession = {
    id: crypto.randomUUID(),
    startedAt: now,
    ...planFast(now, type),
  };
  await db.fastingSessions.add(session);
  return session;
}

export async function endFast(id: string, now = Date.now()): Promise<void> {
  await db.fastingSessions.update(id, { endedAt: now });
}

export function activeFast(sessions: FastingSession[], now = Date.now()): FastingSession | null {
  return sessions.find((session) => !session.endedAt && now < session.startedAt + 24 * 60 * 60 * 1000) ?? null;
}
