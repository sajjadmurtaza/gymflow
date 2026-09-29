import type { Exercise } from "@/types";

/** Sanity bounds for what the logger will accept. These are not strength standards. */
export type LoadEquipment = "dumbbell" | "barbell" | "machine" | "cable" | "bodyweight";

export type LoadRules = {
  minWeight: number;
  maxWeight: number;
  step: number;
  unit: "kg";
  loadMeaning: "per_side" | "total";
  allowsExternalLoad: boolean;
  equipmentType: LoadEquipment;
};

export type GymEquipmentLimits = Partial<Record<LoadEquipment, Partial<Pick<LoadRules, "minWeight" | "maxWeight" | "step">>>>;

export type SetIssueField = "weight" | "reps" | "assistance" | "duration" | "distance";

export type SetIssue = {
  field: SetIssueField;
  code: "negative" | "above_max" | "below_min" | "increment" | "external";
  limit?: number;
};

export const WORKOUT_LIMITS = {
  sets: { min: 1, default: 4, max: 10 },
  reps: { min: 1, max: 100 },
  restSeconds: { min: 0, max: 600 },
  exerciseCount: { min: 1, max: 20 },
  durationMinutes: { min: 1, max: 360 },
  distanceMeters: { min: 1, max: 100_000 },
} as const;

export const DEFAULT_WORKING_SETS = WORKOUT_LIMITS.sets.default;

export const EQUIPMENT_LIMITS: Record<LoadEquipment, Omit<LoadRules, "equipmentType">> = {
  dumbbell: { minWeight: 1, maxWeight: 200, step: 0.5, unit: "kg", loadMeaning: "per_side", allowsExternalLoad: true },
  barbell: { minWeight: 1, maxWeight: 200, step: 0.5, unit: "kg", loadMeaning: "total", allowsExternalLoad: true },
  machine: { minWeight: 1, maxWeight: 200, step: 0.5, unit: "kg", loadMeaning: "total", allowsExternalLoad: true },
  cable: { minWeight: 1, maxWeight: 200, step: 0.5, unit: "kg", loadMeaning: "total", allowsExternalLoad: true },
  bodyweight: { minWeight: 0, maxWeight: 0, step: 1, unit: "kg", loadMeaning: "total", allowsExternalLoad: false },
};

const KIND_BY_EQUIPMENT: Record<string, LoadEquipment> = {
  dumbbell: "dumbbell",
  kettlebell: "dumbbell",
  barbell: "barbell",
  smith_machine: "barbell",
  cable_station: "cable",
  leg_press: "machine",
  hack_squat: "machine",
  leg_extension: "machine",
  leg_curl: "machine",
  chest_press_machine: "machine",
  shoulder_press_machine: "machine",
  lat_pulldown: "machine",
  seated_row: "machine",
  pec_deck: "machine",
  preacher_curl: "machine",
  tricep_pushdown: "machine",
  back_extension: "machine",
  ab_crunch_machine: "machine",
  treadmill: "machine",
  exercise_bike: "machine",
  pull_up_bar: "bodyweight",
  dip_bar: "bodyweight",
  resistance_bands: "bodyweight",
  bodyweight: "bodyweight",
};

type LoadSubject = {
  equipment?: readonly string[];
  equipmentType?: LoadEquipment;
  loadRules?: Partial<Omit<LoadRules, "equipmentType">>;
  loadMeaning?: "per_side" | "total";
  trackingType?: Exercise["trackingType"];
};

export function equipmentKind(exercise: LoadSubject): LoadEquipment {
  if (exercise.equipmentType) return exercise.equipmentType;
  for (const id of exercise.equipment ?? []) {
    const kind = KIND_BY_EQUIPMENT[id];
    if (kind) return kind;
  }
  return "bodyweight";
}

/** Exercise numbers win over the equipment default. A gym limit then replaces the numeric cap for that equipment. */
export function getExerciseLoadRules(exercise: LoadSubject, gymLimits?: GymEquipmentLimits): LoadRules {
  const equipmentType = equipmentKind(exercise);
  const base = EQUIPMENT_LIMITS[equipmentType];
  const gym = gymLimits?.[equipmentType];
  return {
    ...base,
    ...exercise.loadRules,
    ...(gym?.minWeight !== undefined ? { minWeight: gym.minWeight } : {}),
    ...(gym?.maxWeight !== undefined ? { maxWeight: gym.maxWeight } : {}),
    ...(gym?.step !== undefined ? { step: gym.step } : {}),
    loadMeaning: exercise.loadRules?.loadMeaning ?? exercise.loadMeaning ?? base.loadMeaning,
    equipmentType,
  };
}

export function isValidIncrement(value: number, step: number): boolean {
  if (step <= 0) return false;
  const precision = 1000;
  return Math.round(value * precision) % Math.round(step * precision) === 0;
}

export function clampWorkingSets(count: number, band?: { min: number; max: number }): number {
  const next = band ? Math.min(band.max, Math.max(band.min, count)) : count;
  return Math.min(WORKOUT_LIMITS.sets.max, Math.max(WORKOUT_LIMITS.sets.min, next));
}

export function validateRestSeconds(seconds: number): { valid: boolean; errors: SetIssue[] } {
  return rangeIssue("duration", seconds, WORKOUT_LIMITS.restSeconds.min, WORKOUT_LIMITS.restSeconds.max, 1);
}

export function validateSet(input: {
  exercise: LoadSubject;
  weight?: number;
  reps?: number;
  assistanceKg?: number;
  durationMinutes?: number;
  distanceMeters?: number;
  gymLimits?: GymEquipmentLimits;
}): { valid: boolean; errors: SetIssue[]; rules: LoadRules } {
  const rules = getExerciseLoadRules(input.exercise, input.gymLimits);
  const tracking = input.exercise.trackingType ?? "weight_reps";
  const errors: SetIssue[] = [];
  if (tracking === "duration") {
    errors.push(...rangeIssue("duration", input.durationMinutes ?? input.reps ?? Number.NaN, WORKOUT_LIMITS.durationMinutes.min, WORKOUT_LIMITS.durationMinutes.max, 1).errors);
    if (input.distanceMeters !== undefined) errors.push(...rangeIssue("distance", input.distanceMeters, 0, WORKOUT_LIMITS.distanceMeters.max, 1).errors);
  } else if (tracking === "distance") {
    errors.push(...rangeIssue("distance", input.distanceMeters ?? Number.NaN, WORKOUT_LIMITS.distanceMeters.min, WORKOUT_LIMITS.distanceMeters.max, 1).errors);
  } else if (tracking === "weight_distance") {
    errors.push(...weightIssues(input.weight, rules));
    errors.push(...rangeIssue("distance", input.distanceMeters ?? Number.NaN, WORKOUT_LIMITS.distanceMeters.min, WORKOUT_LIMITS.distanceMeters.max, 1).errors);
  } else if (tracking === "bodyweight_reps" || tracking === "reps_only") {
    const load = input.weight ?? 0;
    if (!rules.allowsExternalLoad && load !== 0) errors.push({ field: "weight", code: "external" });
    if (rules.allowsExternalLoad) errors.push(...weightIssues(load, rules));
    errors.push(...repIssues(input.reps));
  } else if (tracking === "assisted_reps") {
    errors.push(...weightIssues(input.assistanceKg ?? input.weight, rules, "assistance"));
    errors.push(...repIssues(input.reps));
  } else {
    errors.push(...weightIssues(input.weight, rules));
    errors.push(...repIssues(input.reps));
  }
  return { valid: errors.length === 0, errors, rules };
}

export function loggedSetProblems(
  session: { exercises: { performedExerciseId: string; sets: { weightKg: number; reps: number; assistanceKg?: number; durationMinutes?: number; distanceMeters?: number }[] }[] },
  resolve: (exerciseId: string) => LoadSubject | undefined,
): SetIssue[] {
  const issues: SetIssue[] = [];
  for (const log of session.exercises) {
    const exercise = resolve(log.performedExerciseId);
    for (const set of log.sets) {
      if (!exercise) {
        issues.push({ field: "weight", code: "external" });
        continue;
      }
      issues.push(...validateSet({ exercise, weight: set.weightKg, reps: set.reps, assistanceKg: set.assistanceKg, durationMinutes: set.durationMinutes, distanceMeters: set.distanceMeters }).errors);
    }
  }
  return issues;
}

function weightIssues(value: number | undefined, rules: LoadRules, field: SetIssueField = "weight"): SetIssue[] {
  if (value === undefined || Number.isNaN(value)) return [{ field, code: "below_min", limit: rules.minWeight }];
  if (value < 0) return [{ field, code: "negative" }];
  if (value > rules.maxWeight) return [{ field, code: "above_max", limit: rules.maxWeight }];
  if (value < rules.minWeight) return [{ field, code: "below_min", limit: rules.minWeight }];
  if (!isValidIncrement(value, rules.step)) return [{ field, code: "increment", limit: rules.step }];
  return [];
}

function repIssues(value: number | undefined): SetIssue[] {
  return rangeIssue("reps", value ?? Number.NaN, WORKOUT_LIMITS.reps.min, WORKOUT_LIMITS.reps.max, 1).errors;
}

function rangeIssue(field: SetIssueField, value: number, min: number, max: number, step: number): { valid: boolean; errors: SetIssue[] } {
  const errors: SetIssue[] = [];
  if (Number.isNaN(value) || value < min) errors.push({ field, code: "below_min", limit: min });
  else if (value > max) errors.push({ field, code: "above_max", limit: max });
  else if (!isValidIncrement(value, step)) errors.push({ field, code: "increment", limit: step });
  return { valid: errors.length === 0, errors };
}
