import type { ActivityLevel } from "@/types";
import { heldElapsedMs } from "@/services/timing";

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

export function moveForTraining(focus: TrainingFocus, now = new Date(), activity?: ActivityLevel): MovePlan {
  if (activity === "sedentary") return PLAN_BY_KIND.walk10;
  if (activity === "light") return PLAN_BY_KIND.walk5;
  if (activity === "extreme") return PLAN_BY_KIND.stretch;
  if (activity === "very") {
    const choices = MOVE_CHOICES[focus];
    const mobility = choices[0] === "walk10" ? choices[1] : choices[0];
    return PLAN_BY_KIND[mobility];
  }
  const choices = MOVE_CHOICES[focus];
  const kind = choices[Math.abs(dayNumber(now)) % 2]!;
  return PLAN_BY_KIND[kind];
}

export function moveVisual(kind: MoveKind): { picture?: "walk" | "plank"; gear?: "bodyweight" } {
  if (kind === "walk5" || kind === "walk10") return { picture: "walk" };
  if (kind === "plank" || kind === "side" || kind === "wall") return { picture: "plank" };
  return { gear: "bodyweight" };
}

export function planByKind(kind: MoveKind): MovePlan {
  return PLAN_BY_KIND[kind];
}

/** A saved amount against its target, capped from 0 to 100. A missing target is 0. */
export function pointPercent(amount: number, total: number): number {
  if (!Number.isFinite(amount) || !Number.isFinite(total) || total <= 0) return 0;
  return Math.round(Math.min(100, Math.max(0, (amount / total) * 100)));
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

export type DayPart = "morning" | "afternoon" | "evening" | "night";

/** Local hour on the device. 05:00 morning, 12:00 afternoon, 18:00 evening, 21:00 night. */
export function dayPart(hour: number): DayPart {
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 18) return "afternoon";
  if (hour >= 18 && hour < 21) return "evening";
  return "night";
}

export type SolarClock = { sunrise: number; sunset: number };
export type GreetTone = "ready" | "count" | "start" | "light" | "recover";

function wrapDegrees(value: number): number {
  const turns = value % 360;
  return turns < 0 ? turns + 360 : turns;
}

function wrapHours(value: number): number {
  const turns = value % 24;
  return turns < 0 ? turns + 24 : turns;
}

/**
 * Sunrise and sunset as minutes from local midnight.
 * offsetMinutes is the device zone east of UTC. Callers pass a location only after permission.
 */
export function solarMinutes(latitude: number, longitude: number, date: Date, offsetMinutes = -date.getTimezoneOffset()): SolarClock | null {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude) || latitude > 90 || latitude < -90 || longitude > 180 || longitude < -180) {
    return null;
  }
  const start = new Date(date.getFullYear(), 0, 0);
  const day = Math.floor((date.getTime() - start.getTime()) / 86_400_000);
  const side = (rising: boolean): number | null => {
    const approx = day + ((rising ? 6 : 18) - longitude / 15) / 24;
    const anomaly = 0.9856 * approx - 3.289;
    const ecliptic = wrapDegrees(anomaly + 1.916 * Math.sin((anomaly * Math.PI) / 180) + 0.02 * Math.sin((2 * anomaly * Math.PI) / 180) + 282.634);
    let right = (Math.atan(0.91764 * Math.tan((ecliptic * Math.PI) / 180)) * 180) / Math.PI;
    right = wrapDegrees(right);
    right = right + (Math.floor(ecliptic / 90) * 90 - Math.floor(right / 90) * 90);
    right /= 15;
    const sinDec = 0.39782 * Math.sin((ecliptic * Math.PI) / 180);
    const cosDec = Math.cos(Math.asin(sinDec));
    const lat = (latitude * Math.PI) / 180;
    const cosHour = (Math.cos((90.833 * Math.PI) / 180) - sinDec * Math.sin(lat)) / (cosDec * Math.cos(lat));
    if (cosHour > 1 || cosHour < -1) return null;
    const hourAngle = ((rising ? 360 - (Math.acos(cosHour) * 180) / Math.PI : (Math.acos(cosHour) * 180) / Math.PI) / 15);
    const universal = wrapHours(hourAngle + right - 0.06571 * approx - 6.622 - longitude / 15);
    return Math.round(wrapHours(universal + offsetMinutes / 60) * 60);
  };
  const sunrise = side(true);
  const sunset = side(false);
  if (sunrise === null || sunset === null || sunrise >= sunset) return null;
  return { sunrise, sunset };
}

export function greetPart(part: DayPart, minutes: number, solar: SolarClock | null): DayPart {
  if (part === "night" || !solar) return part;
  if (minutes >= solar.sunset - 45 && minutes < 21 * 60) return "evening";
  return part;
}

export function greetTone(part: DayPart, minutes: number, solar: SolarClock | null): GreetTone {
  const shown = greetPart(part, minutes, solar);
  if (shown === "night") return "recover";
  if (shown === "evening") return "light";
  if (shown === "afternoon") return "start";
  if (solar && minutes >= solar.sunrise) return "count";
  return "ready";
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

export function sessionLeft(
  startedAt: number,
  durationSeconds: number,
  now: number,
  hold?: { pausedAt?: number; totalPausedMs?: number },
): number {
  return Math.max(0, durationSeconds * 1000 - heldElapsedMs(startedAt, now, hold));
}
