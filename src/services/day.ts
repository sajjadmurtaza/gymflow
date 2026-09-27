export const MOVE_PLAN = [
  { kind: "plank", seconds: 180 },
  { kind: "side", seconds: 180 },
  { kind: "wall", seconds: 180 },
  { kind: "hip", seconds: 180 },
  { kind: "shoulder", seconds: 180 },
  { kind: "walk5", seconds: 300 },
  { kind: "walk10", seconds: 600 },
  { kind: "squat", seconds: 180 },
  { kind: "stretch", seconds: 180 },
] as const;

export type MoveKind = (typeof MOVE_PLAN)[number]["kind"];

const MOVE_KEY = {
  plank: "movePlank",
  side: "moveSide",
  wall: "moveWall",
  hip: "moveHip",
  shoulder: "moveShoulder",
  walk5: "moveWalk5",
  walk10: "moveWalk10",
  squat: "moveSquat",
  stretch: "moveStretch",
} as const;

export function moveCopyKey(kind: MoveKind): (typeof MOVE_KEY)[MoveKind] {
  return MOVE_KEY[kind];
}
export type MovePlan = (typeof MOVE_PLAN)[number];
export type TrainingFocus = "upper" | "lower" | "recovery" | "done";

const PLAN_BY_KIND = Object.fromEntries(MOVE_PLAN.map((plan) => [plan.kind, plan])) as Record<MoveKind, MovePlan>;

const MOVE_CHOICES: Record<TrainingFocus, readonly [MoveKind, MoveKind]> = {
  upper: ["hip", "walk5"],
  lower: ["shoulder", "walk5"],
  recovery: ["walk10", "stretch"],
  done: ["stretch", "stretch"],
};

const UPPER = new Set(["chest", "upper_chest", "lower_chest", "front_delts", "side_delts", "rear_delts", "triceps", "biceps", "lats"]);
const LOWER = new Set(["quads", "hamstrings", "glutes", "calves"]);

export const DEFAULT_WINDOWS = {
  midday: 13 * 60,
  evening: 18 * 60,
  windDownLead: 30,
};

export type DayWindows = typeof DEFAULT_WINDOWS;

export type DaySignal =
  | { id: "water-none" }
  | { id: "water-half"; loggedMl: number; goalMl: number }
  | { id: "wind-down"; minutesUntilBed: number };

export type CheckFlags = {
  training: boolean;
  water: boolean;
  movement: boolean;
  mind: boolean;
  meals: boolean;
  sleep: boolean;
};

const DEFAULT_BEDTIME = 22 * 60 + 30;

function dayNumber(now: Date): number {
  const start = Date.UTC(now.getFullYear(), 0, 0);
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.floor((today - start) / 86_400_000);
}

export function trainingFocus(muscles: string[], completed: boolean, hasWorkout: boolean): TrainingFocus {
  if (completed) return "done";
  if (!hasWorkout) return "recovery";
  const upper = muscles.some((muscle) => UPPER.has(muscle));
  const lower = muscles.some((muscle) => LOWER.has(muscle));
  if (lower && !upper) return "lower";
  if (upper && !lower) return "upper";
  return "recovery";
}

export function moveForTraining(focus: TrainingFocus, now = new Date()): MovePlan {
  const choices = MOVE_CHOICES[focus];
  const kind = choices[Math.abs(dayNumber(now)) % 2]!;
  return PLAN_BY_KIND[kind];
}

export function planByKind(kind: MoveKind): MovePlan {
  return PLAN_BY_KIND[kind];
}

export function bedtimeMinutes(value: string): number {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!match) return DEFAULT_BEDTIME;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return DEFAULT_BEDTIME;
  return hours * 60 + minutes;
}

export function daySignal(input: {
  now: Date;
  waterMl: number;
  goalMl: number;
  bedtime: string;
  windDown: boolean;
  windows?: DayWindows;
}): DaySignal | null {
  const windows = input.windows ?? DEFAULT_WINDOWS;
  const minutes = input.now.getHours() * 60 + input.now.getMinutes();
  const bed = bedtimeMinutes(input.bedtime);
  if (input.windDown) {
    const until = bed - minutes;
    if (until > 0 && until <= windows.windDownLead) return { id: "wind-down", minutesUntilBed: until };
  }
  if (minutes >= bed) return null;
  if (minutes >= windows.midday && input.waterMl <= 0) return { id: "water-none" };
  if (minutes >= windows.evening && input.goalMl > 0 && input.waterMl < input.goalMl * 0.5) {
    return { id: "water-half", loggedMl: input.waterMl, goalMl: input.goalMl };
  }
  return null;
}

export function completedChecks(flags: CheckFlags): number {
  return [flags.training, flags.water, flags.movement, flags.mind, flags.meals, flags.sleep].filter(Boolean).length;
}

export function dayKey(now = new Date()): string {
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export function recentDayKeys(now: Date, count = 7): string[] {
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(now);
    date.setDate(now.getDate() - (count - 1 - index));
    return dayKey(date);
  });
}

export function presence(days: string[], marked: string[]): boolean[] {
  const set = new Set(marked);
  return days.map((day) => set.has(day));
}

export function sessionLeft(startedAt: number, durationSeconds: number, now: number): number {
  return Math.max(0, startedAt + durationSeconds * 1000 - now);
}
