import type { ActivityLevel, Goal } from "@/types";

export type BodyStats = {
  age: number;
  sex: "woman" | "man";
  heightCm: number;
  weightKg: number;
  activity: ActivityLevel;
  goal: Goal;
};

export type WeightAim = "lose" | "gain" | "keep";
export type BmiReason = "high" | "low" | "fit-lose" | "fit-gain" | "keep";

export type EnergyPlan = {
  bmi: number;
  bmr: number;
  maintenance: number;
  low: number;
  high: number;
  start: number;
  aim: WeightAim;
  reason: BmiReason;
  activity: ActivityLevel;
  /** Kilograms a week this target is built for. Zero when the target only holds weight. */
  weeklyKg: number;
};

const ACTIVITY: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  very: 1.725,
  extreme: 1.9,
};

/** About 7,700 kcal per kilogram of body weight. Daily change = weekly kg × 7700 / 7. */
const KCAL_PER_KG = 7700;
const FLOOR = { woman: 1200, man: 1500 } as const;

function aimFor(bmi: number, goal: Goal): { aim: WeightAim; reason: BmiReason } {
  if (bmi < 18.5) return { aim: "gain", reason: "low" };
  if (bmi >= 25) return { aim: "lose", reason: "high" };
  if (goal === "fat_loss") return { aim: "lose", reason: "fit-lose" };
  if (goal === "muscle_gain") return { aim: "gain", reason: "fit-gain" };
  return { aim: "keep", reason: "keep" };
}

function weeklyBand(aim: WeightAim, bmi: number, weightKg: number): { start: number; slow: number; fast: number } {
  if (aim === "keep") return { start: 0, slow: 0, fast: 0 };
  if (aim === "gain") {
    const fast = bmi < 18.5 ? 0.5 : 0.25;
    return { start: fast, slow: 0.25, fast };
  }
  const cap = Math.min(1, Math.round(weightKg * 0.01 * 100) / 100);
  if (bmi >= 30) {
    const start = Math.min(0.75, cap);
    return { start, slow: Math.min(0.5, start), fast: Math.max(start, cap) };
  }
  if (bmi >= 25) return { start: 0.5, slow: 0.25, fast: 0.5 };
  return { start: 0.25, slow: 0.25, fast: 0.25 };
}

function dailyKcal(weeklyKg: number): number {
  return (weeklyKg * KCAL_PER_KG) / 7;
}

function round50(kcal: number): number {
  return Math.round(kcal / 50) * 50;
}

/** Whole units only. Empty clears. Null means the keystroke is outside the range, so the field stays as it was. */
export function wholeMeasure(raw: string, min: number, max: number): string | null {
  const digits = raw.replace(/\D/g, "");
  if (digits === "") return "";
  return canReach(digits, min, max) ? digits : null;
}

function canReach(digits: string, min: number, max: number): boolean {
  const maxLen = String(Math.trunc(max)).length;
  if (digits.length > maxLen) return false;
  const value = Number(digits);
  if (value >= min && value <= max) return true;
  for (let len = digits.length + 1; len <= maxLen; len += 1) {
    const low = Number(digits.padEnd(len, "0"));
    const high = Number(digits.padEnd(len, "9"));
    if (high >= min && low <= max) return true;
  }
  return false;
}

export function bodyStats(input: Partial<BodyStats>): BodyStats | null {
  if (
    input.age === undefined ||
    input.sex === undefined ||
    input.heightCm === undefined ||
    input.weightKg === undefined ||
    input.activity === undefined ||
    input.goal === undefined
  ) {
    return null;
  }
  if (!Number.isInteger(input.age) || input.age < 15 || input.age > 70) return null;
  if (!Number.isInteger(input.heightCm) || input.heightCm < 120 || input.heightCm > 250) return null;
  if (!Number.isInteger(input.weightKg) || input.weightKg < 40 || input.weightKg > 150) return null;
  return {
    age: input.age,
    sex: input.sex,
    heightCm: input.heightCm,
    weightKg: input.weightKg,
    activity: input.activity,
    goal: input.goal,
  };
}

/** Mifflin–St Jeor. Woman uses −161, man uses +5. */
export function restingCalories(stats: BodyStats): number {
  const base = 10 * stats.weightKg + 6.25 * stats.heightCm - 5 * stats.age;
  return stats.sex === "man" ? base + 5 : base - 161;
}

export function maintenanceCalories(resting: number, activity: ActivityLevel): number {
  return resting * ACTIVITY[activity];
}

export function energyPlan(input: Partial<BodyStats>): EnergyPlan | null {
  const stats = bodyStats(input);
  if (!stats) return null;
  const index = stats.weightKg / (stats.heightCm / 100) ** 2;
  const resting = restingCalories(stats);
  const maintenance = maintenanceCalories(resting, stats.activity);
  const chosen = aimFor(index, stats.goal);
  const band = weeklyBand(chosen.aim, index, stats.weightKg);
  const floor = FLOOR[stats.sex];
  const raw = chosen.aim === "lose" ? maintenance - dailyKcal(band.start) : chosen.aim === "gain" ? maintenance + dailyKcal(band.start) : maintenance;
  const held = chosen.aim === "lose" && Math.max(floor, raw) >= maintenance - 25;
  const aim: WeightAim = held ? "keep" : chosen.aim;
  const reason: BmiReason = held ? "keep" : chosen.reason;
  const at = (weeklyKg: number) => {
    const shifted = aim === "lose" ? maintenance - dailyKcal(weeklyKg) : aim === "gain" ? maintenance + dailyKcal(weeklyKg) : maintenance;
    return round50(Math.max(floor, shifted));
  };
  const start = at(aim === "keep" ? 0 : band.start);
  const slow = at(aim === "keep" ? 0 : band.slow);
  const fast = at(aim === "keep" ? 0 : band.fast);
  return {
    bmi: Math.round(index * 10) / 10,
    bmr: round50(resting),
    maintenance: round50(maintenance),
    low: Math.min(slow, fast),
    high: Math.max(slow, fast),
    start,
    aim,
    reason,
    activity: stats.activity,
    weeklyKg: aim === "keep" ? 0 : band.start,
  };
}
