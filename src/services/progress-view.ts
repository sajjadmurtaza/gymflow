import { getExercise } from "@/data/exercises/catalog";
import type { Goal, MuscleId, WorkoutSession } from "@/types";
import { trainedMinutes } from "@/services/stats";
import { bestEstimated1rm } from "@/services/lift";

export type LoggedPoint = {
  at: number;
  weight: number;
  reps: number[];
};

export type LoggedExercise = {
  id: string;
  points: LoggedPoint[];
};

function stamp(value: Date | string): number {
  return value instanceof Date ? value.getTime() : new Date(value).getTime();
}

function doneSessions(sessions: WorkoutSession[]) {
  return sessions
    .filter(
      (session): session is WorkoutSession & { completedAt: Date | string } =>
        Boolean(session.completedAt),
    )
    .sort((a, b) => stamp(a.completedAt) - stamp(b.completedAt));
}

export function loggedExercises(sessions: WorkoutSession[]): LoggedExercise[] {
  const grouped = new Map<string, LoggedPoint[]>();
  for (const session of doneSessions(sessions)) {
    for (const log of session.exercises) {
      const sets = log.sets.filter((set) => set.reps > 0);
      if (sets.length === 0) continue;
      const id = log.performedExerciseId || log.exerciseId;
      const point: LoggedPoint = {
        at: stamp(session.completedAt),
        weight: Math.max(...sets.map((set) => set.weightKg)),
        reps: sets.map((set) => set.reps),
      };
      grouped.set(id, [...(grouped.get(id) ?? []), point]);
    }
  }
  return [...grouped.entries()].map(([id, points]) => ({ id, points }));
}

export function tracksLoad(goal: Goal): boolean {
  return (
    goal === "muscle_gain" || goal === "strength" || goal === "general_fitness"
  );
}

export function mostImproved(
  exercises: LoggedExercise[],
): { id: string; start: number; current: number; gain: number } | null {
  let winner: {
    id: string;
    start: number;
    current: number;
    gain: number;
  } | null = null;
  for (const exercise of exercises) {
    if (exercise.points.length < 2) continue;
    const startPoint = exercise.points[0];
    const endPoint = exercise.points[exercise.points.length - 1];
    if (!startPoint || !endPoint) continue;
    const gain = Math.round((endPoint.weight - startPoint.weight) * 10) / 10;
    if (gain <= 0) continue;
    if (!winner || gain > winner.gain)
      winner = {
        id: exercise.id,
        start: startPoint.weight,
        current: endPoint.weight,
        gain,
      };
  }
  return winner;
}

export function monthCells(
  sessions: { completedAt?: Date | string }[],
  now = new Date(),
): { date: number; done: boolean }[] {
  const year = now.getFullYear();
  const month = now.getMonth();
  const last = new Date(year, month + 1, 0).getDate();
  const trained = new Set(
    sessions.flatMap((session) => {
      if (!session.completedAt) return [];
      const when = session.completedAt;
      const date = new Date(stamp(when));
      if (date.getMonth() !== month || date.getFullYear() !== year) return [];
      return [date.getDate()];
    }),
  );
  const weekday = new Date(year, month, 1).getDay();
  const lead = weekday === 0 ? 6 : weekday - 1;
  const cells = Array.from({ length: lead }, () => ({ date: 0, done: false }));
  for (let date = 1; date <= last; date += 1)
    cells.push({ date, done: trained.has(date) });
  return cells;
}

export type HeatCell = {
  key: string;
  minutes: number;
  future: boolean;
};

export function yearHeat(
  sessions: WorkoutSession[],
  now = new Date(),
  weeks = 20,
): HeatCell[] {
  const minutes = new Map<string, number>();
  for (const session of doneSessions(sessions)) {
    const when = new Date(stamp(session.completedAt));
    const key = `${when.getFullYear()}-${String(when.getMonth() + 1).padStart(2, "0")}-${String(when.getDate()).padStart(2, "0")}`;
    minutes.set(key, (minutes.get(key) ?? 0) + trainedMinutes(session));
  }
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  const weekday = start.getDay();
  start.setDate(
    start.getDate() - (weekday === 0 ? 6 : weekday - 1) - (weeks - 1) * 7,
  );
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  return Array.from({ length: weeks * 7 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    return {
      key,
      minutes: minutes.get(key) ?? 0,
      future: date.getTime() > today.getTime(),
    };
  });
}

export function muscleBars(
  sessions: WorkoutSession[],
  now = new Date(),
  windowDays = 30,
): { muscle: MuscleId; sets: number }[] {
  const start = now.getTime() - windowDays * 24 * 60 * 60 * 1000;
  const counts = new Map<MuscleId, number>();
  for (const session of doneSessions(sessions)) {
    if (stamp(session.completedAt) < start) continue;
    for (const log of session.exercises) {
      const sets = log.sets.filter((set) => set.reps > 0).length;
      if (sets === 0) continue;
      const exercise = getExercise(log.performedExerciseId || log.exerciseId);
      for (const muscle of exercise?.primaryMuscles ?? []) {
        counts.set(muscle, (counts.get(muscle) ?? 0) + sets);
      }
    }
  }
  return [...counts.entries()]
    .map(([muscle, sets]) => ({ muscle, sets }))
    .sort((a, b) => b.sets - a.sets)
    .slice(0, 6);
}

export type MuscleMode = "balance" | "fatigue" | "idle";

export function muscleView(
  sessions: WorkoutSession[],
  now = new Date(),
  mode: MuscleMode = "balance",
): { muscle: MuscleId; value: number }[] {
  if (mode === "balance")
    return muscleBars(sessions, now, 14).map((row) => ({
      muscle: row.muscle,
      value: row.sets,
    }));
  if (mode === "fatigue")
    return muscleBars(sessions, now, 2).map((row) => ({
      muscle: row.muscle,
      value: row.sets,
    }));
  const last = new Map<MuscleId, number>();
  for (const session of doneSessions(sessions)) {
    const at = stamp(session.completedAt);
    for (const log of session.exercises) {
      if (!log.sets.some((set) => set.reps > 0)) continue;
      const exercise = getExercise(log.performedExerciseId || log.exerciseId);
      for (const muscle of exercise?.primaryMuscles ?? []) {
        const previous = last.get(muscle) ?? 0;
        if (at > previous) last.set(muscle, at);
      }
    }
  }
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);
  return [...last.entries()]
    .map(([muscle, at]) => {
      const day = new Date(at);
      day.setHours(0, 0, 0, 0);
      return {
        muscle,
        value: Math.max(
          0,
          Math.round((today.getTime() - day.getTime()) / 86400000),
        ),
      };
    })
    .sort((a, b) => b.value - a.value)
    .slice(0, 6);
}

export function exerciseBests(
  sessions: WorkoutSession[],
): { id: string; kg: number; weightKg: number; reps: number }[] {
  const grouped = new Map<string, { weightKg: number; reps: number }[]>();
  for (const session of doneSessions(sessions)) {
    for (const log of session.exercises) {
      const id = log.performedExerciseId || log.exerciseId;
      const sets = log.sets.filter((set) => set.reps > 0 && set.weightKg > 0);
      if (sets.length === 0) continue;
      grouped.set(id, [...(grouped.get(id) ?? []), ...sets]);
    }
  }
  return [...grouped.entries()]
    .flatMap(([id, sets]) => {
      const best = bestEstimated1rm(sets);
      return best ? [{ id, ...best }] : [];
    })
    .sort((a, b) => b.kg - a.kg)
    .slice(0, 6);
}

export type TrackKind = "weight" | "minutes" | "reps";

export type RecentTrack = {
  id: string;
  kind: TrackKind;
  points: { at: number; value: number }[];
};

/** One bar per recent finished session, for the exercises you actually did. */
export function recentTracks(
  sessions: WorkoutSession[],
  limit = 6,
): RecentTrack[] {
  const grouped = new Map<
    string,
    { at: number; value: number; kind: TrackKind }[]
  >();
  for (const session of doneSessions(sessions)) {
    const seen = new Set<string>();
    for (const log of session.exercises) {
      const sets = log.sets.filter((set) => set.reps > 0);
      if (sets.length === 0) continue;
      const id = log.performedExerciseId || log.exerciseId;
      if (seen.has(id)) continue;
      seen.add(id);
      const heaviest = Math.max(...sets.map((set) => set.weightKg));
      const exercise = getExercise(id);
      const kind: TrackKind =
        exercise?.movementPattern === "cardio"
          ? "minutes"
          : heaviest > 0
            ? "weight"
            : "reps";
      const value =
        kind === "weight"
          ? heaviest
          : sets.reduce((sum, set) => sum + set.reps, 0);
      grouped.set(id, [
        ...(grouped.get(id) ?? []),
        { at: stamp(session.completedAt), value, kind },
      ]);
    }
  }
  return [...grouped.entries()]
    .map(([id, points]) => {
      const kept = points.slice(-7);
      const last = kept[kept.length - 1]!;
      return {
        id,
        kind: last.kind,
        points: kept.map(({ at, value }) => ({ at, value })),
        latest: last.at,
      };
    })
    .sort((a, b) => b.latest - a.latest)
    .slice(0, limit)
    .map(({ id, kind, points }) => ({ id, kind, points }));
}
