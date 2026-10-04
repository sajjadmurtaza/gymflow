import type { WorkoutSession } from "@/types";

export interface TrainingStats {
  total: number;
  thisWeek: number;
  thisMonth: number;
  weeksActive: number;
  hours: number;
  minutes: number;
  last: WorkoutSession | null;
}

function at(value: Date | string | number | undefined): number {
  if (!value) return 0;
  return value instanceof Date ? value.getTime() : new Date(value).getTime();
}

function startOfWeek(now: Date): number {
  const copy = new Date(now);
  const day = copy.getDay();
  const delta = day === 0 ? 6 : day - 1;
  copy.setHours(0, 0, 0, 0);
  copy.setDate(copy.getDate() - delta);
  return copy.getTime();
}

function weekKey(time: number): string {
  const date = new Date(time);
  const day = date.getDay();
  const delta = day === 0 ? 6 : day - 1;
  date.setDate(date.getDate() - delta);
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

export function summarizeSessions(sessions: WorkoutSession[], now = new Date()): TrainingStats {
  const done = sessions.filter((session) => session.completedAt);
  const weekStart = startOfWeek(now);
  const month = now.getMonth();
  const year = now.getFullYear();
  const thisWeek = done.filter((session) => at(session.completedAt) >= weekStart);
  const thisMonth = done.filter((session) => {
    const date = new Date(at(session.completedAt));
    return date.getMonth() === month && date.getFullYear() === year;
  });
  const weeks = new Set(done.map((session) => weekKey(at(session.completedAt))));
  const last = [...done].sort((a, b) => at(b.completedAt) - at(a.completedAt))[0] ?? null;
  const minutes = done.reduce((sum, session) => sum + trainedMinutes(session), 0);
  return {
    total: done.length,
    thisWeek: thisWeek.length,
    thisMonth: thisMonth.length,
    weeksActive: weeks.size,
    hours: Math.round(minutes / 60),
    minutes,
    last,
  };
}

/** Strong/Hevy volume: completed kg × reps. Bodyweight sets add 0. */
export function sessionTonnage(session: WorkoutSession): number {
  let total = 0;
  for (const log of session.exercises) {
    for (const set of log.sets) {
      if (set.reps > 0 && set.weightKg > 0) total += set.weightKg * set.reps;
    }
  }
  return Math.round(total);
}

export function trainedMinutes(session: WorkoutSession): number {
  const start = at(session.startedAt);
  const closed = at(session.completedAt);
  if (!start || !closed || closed <= start) return 0;
  const paused = Math.max(0, session.pausedMs ?? 0);
  const sets = session.exercises.flatMap((log) => log.sets.map((set) => at(set.completedAt))).filter((time) => time >= start && time <= closed);
  if (sets.length === 0) {
    const span = closed - start - paused;
    if (span > 3 * 60 * 60_000) return 0;
    return Math.max(1, Math.round(span / 60000));
  }
  const last = Math.max(...sets);
  const end = closed - last > 30 * 60_000 ? last : closed;
  return Math.max(1, Math.round((end - start - paused) / 60000));
}

export function weekTraining(sessions: WorkoutSession[], now = new Date()): { workouts: number; exercises: number; minutes: number } {
  const start = startOfWeek(now);
  const done = sessions.filter((session) => session.completedAt && at(session.completedAt) >= start);
  const exercises = done.reduce(
    (sum, session) => sum + session.exercises.filter((log) => log.sets.some((set) => set.reps > 0)).length,
    0,
  );
  const minutes = done.reduce((sum, session) => sum + trainedMinutes(session), 0);
  return { workouts: done.length, exercises, minutes };
}

export function weekStart(now: Date): Date {
  const copy = new Date(now);
  copy.setHours(0, 0, 0, 0);
  const day = copy.getDay();
  copy.setDate(copy.getDate() - (day === 0 ? 6 : day - 1));
  return copy;
}

export function weekDays(now = new Date()): Date[] {
  const start = weekStart(now);
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    return date;
  });
}

export function weekStreak(sessions: WorkoutSession[], now = new Date()): number {
  const weeks = new Set(
    sessions.filter((session) => session.completedAt).map((session) => weekKey(at(session.completedAt))),
  );
  const cursor = weekStart(now);
  let count = 0;
  while (weeks.has(weekKey(cursor.getTime()))) {
    count += 1;
    cursor.setDate(cursor.getDate() - 7);
  }
  return count;
}

export function daysAgo(from: Date | string | number, now = new Date()): number {
  const start = new Date(at(from));
  start.setHours(0, 0, 0, 0);
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  return Math.max(0, Math.round((today.getTime() - start.getTime()) / 86400000));
}
