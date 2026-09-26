import type { ExperienceLevel } from "@/types";

const UPPER = new Set([
  "chest",
  "upper_chest",
  "lower_chest",
  "front_delts",
  "side_delts",
  "rear_delts",
  "triceps",
]);
const LOWER = new Set(["quads", "hamstrings", "glutes", "calves"]);

export type Recommendation =
  | { id: "warmup-upper"; minutes: 3 }
  | { id: "warmup-lower"; minutes: 3 }
  | { id: "recovery"; minutes: 10 }
  | { id: "first"; exerciseId: string }
  | { id: "sets"; sets: number; reps: string }
  | { id: "cooldown"; minutes: 3 }
  | { id: "week"; done: number; planned: number };

export type AdviceInput = {
  muscles: string[];
  exerciseIds: string[];
  experience: ExperienceLevel;
  knownExerciseIds: string[];
  completedToday: boolean;
  workoutInProgress: boolean;
  hasWorkoutToday: boolean;
  weekDone: number;
  weekPlanned: number;
  dismissed: string[];
  sets: number;
  reps: string;
};

const ADVICE_KEY = "gymflow-advice";

export function adviceDay(now = new Date()): string {
  const date = new Date(now);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

type AdviceStore = Pick<Storage, "getItem" | "setItem">;

export function readDismissed(now = new Date(), storage: AdviceStore = localStorage): string[] {
  try {
    const raw = storage.getItem(ADVICE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as { day?: unknown; ids?: unknown };
    if (parsed.day !== adviceDay(now) || !Array.isArray(parsed.ids)) return [];
    return parsed.ids.filter((id): id is string => typeof id === "string");
  } catch {
    return [];
  }
}

export function dismissAdvice(id: string, now = new Date(), storage: AdviceStore = localStorage): void {
  try {
    const ids = new Set(readDismissed(now, storage));
    ids.add(id);
    storage.setItem(ADVICE_KEY, JSON.stringify({ day: adviceDay(now), ids: [...ids] }));
  } catch {
    // A full or blocked browser store should not stop the workout.
  }
}

export function seenExercises(
  sessions: { completedAt?: Date | string; exercises: { exerciseId: string; performedExerciseId?: string }[] }[],
): string[] {
  const ids = sessions
    .filter((session) => session.completedAt)
    .flatMap((session) => session.exercises.map((log) => log.performedExerciseId || log.exerciseId));
  return [...new Set(ids)];
}

export function completedToday(
  sessions: { completedAt?: Date | string }[],
  now = new Date(),
): boolean {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  return sessions.some((session) => {
    if (!session.completedAt) return false;
    return new Date(session.completedAt).getTime() >= start.getTime();
  });
}

function weekStart(now: Date): number {
  const copy = new Date(now);
  const day = copy.getDay();
  const delta = day === 0 ? 6 : day - 1;
  copy.setHours(0, 0, 0, 0);
  copy.setDate(copy.getDate() - delta);
  return copy.getTime();
}

export function plannedWeek(
  days: { id: string; dayOfWeek?: number }[],
  sessions: { workoutDayId: string; completedAt?: Date | string }[],
  now = new Date(),
): { dayOfWeek: number; done: boolean }[] {
  const start = weekStart(now);
  const completed = sessions.filter(
    (session): session is { workoutDayId: string; completedAt: Date | string } => Boolean(session.completedAt),
  ).filter((session) => new Date(session.completedAt).getTime() >= start);
  const doneIds = new Set(completed.map((session) => session.workoutDayId));
  const doneDays = new Set(
    completed.map((session) => {
      const date = new Date(session.completedAt);
      const day = date.getDay();
      return day === 0 ? 6 : day - 1;
    }),
  );
  return [...days]
    .filter((day): day is { id: string; dayOfWeek: number } => day.dayOfWeek !== undefined)
    .sort((a, b) => a.dayOfWeek - b.dayOfWeek)
    .map((day) => ({ dayOfWeek: day.dayOfWeek, done: doneIds.has(day.id) || doneDays.has(day.dayOfWeek) }));
}

export function recommendToday(input: AdviceInput): Recommendation[] {
  if (input.workoutInProgress) return [];
  const cards: Recommendation[] = [];
  const push = (card: Recommendation) => {
    if (cards.length >= 2 || input.dismissed.includes(card.id)) return;
    cards.push(card);
  };

  if (input.completedToday) {
    push({ id: "cooldown", minutes: 3 });
    if (input.weekPlanned > 0) push({ id: "week", done: input.weekDone, planned: input.weekPlanned });
    return cards;
  }

  if (input.hasWorkoutToday) {
    const upper = input.muscles.some((muscle) => UPPER.has(muscle));
    const lower = input.muscles.some((muscle) => LOWER.has(muscle));
    if (upper) push({ id: "warmup-upper", minutes: 3 });
    else if (lower) push({ id: "warmup-lower", minutes: 3 });
    if (input.experience === "beginner") {
      const fresh = input.exerciseIds.find((id) => !input.knownExerciseIds.includes(id));
      if (fresh) push({ id: "first", exerciseId: fresh });
      else if (input.knownExerciseIds.length < 2) push({ id: "sets", sets: input.sets, reps: input.reps });
    }
    if (input.weekPlanned > 0) push({ id: "week", done: input.weekDone, planned: input.weekPlanned });
    return cards;
  }

  push({ id: "recovery", minutes: 10 });
  if (input.weekPlanned > 0) push({ id: "week", done: input.weekDone, planned: input.weekPlanned });
  return cards;
}
