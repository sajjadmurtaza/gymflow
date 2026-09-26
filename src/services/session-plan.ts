import { EXERCISES } from "@/data/exercises/catalog";
import type { ActiveWorkoutRecord } from "@/db";
import type { EquipmentId, MuscleId, WorkoutDay, WorkoutSession } from "@/types";
import { starterWeightKg } from "./timing";

const FOCUS: Record<string, MuscleId[]> = {
  chest: ["chest", "upper_chest", "lower_chest"],
  back: ["lats", "upper_back", "traps"],
  shoulders: ["front_delts", "side_delts", "rear_delts"],
  arms: ["biceps", "triceps"],
  legs: ["quads", "hamstrings", "glutes", "calves"],
  full: ["chest", "lats", "quads", "side_delts"],
};

export function localizePlanName(
  name: string,
  words: { upper: string; lower: string; full: string; push: string; pull: string; legs: string },
): string {
  return name
    .replaceAll("Upper", words.upper)
    .replaceAll("Lower", words.lower)
    .replaceAll("Full Body", words.full)
    .replaceAll("Push", words.push)
    .replaceAll("Pull", words.pull)
    .replaceAll("Legs", words.legs);
}

export function headlineFor(name: string): ActiveWorkoutRecord["headline"] {
  if (/lower|leg|hinge|squat/i.test(name)) return "lower";
  if (/full/i.test(name)) return "full";
  return "upper";
}

function blankSession(gymId: string, dayId: string): WorkoutSession {
  return {
    id: crypto.randomUUID(),
    programId: "active-program",
    workoutDayId: dayId,
    gymProfileId: gymId,
    startedAt: new Date(),
    exercises: [],
  };
}

export function activeFromDay(day: WorkoutDay, gymId: string, programId: string): ActiveWorkoutRecord {
  const session = blankSession(gymId, day.id);
  session.programId = programId;
  session.exercises = day.exercises.map((slot) => ({
    exerciseId: slot.exerciseId,
    performedExerciseId: slot.exerciseId,
    wasSwapped: false,
    sets: [],
  }));
  const first = day.exercises[0];
  return {
    id: "current",
    exerciseIndex: 0,
    restStartedAt: null,
    restDurationSeconds: first?.restSeconds ?? 90,
    draftWeightKg: starterWeightKg(first?.exerciseId ?? ""),
    draftReps: first?.repRange.min ?? 8,
    slots: day.exercises.map((slot) => ({
      exerciseId: slot.exerciseId,
      sets: slot.sets,
      repRange: slot.repRange,
      restSeconds: slot.restSeconds,
    })),
    session,
    headline: headlineFor(day.name),
    programLabel: day.name,
    focusId: "",
  };
}

export function chooseSession(options: {
  focus: string | null;
  dayId: string | null;
  active: ActiveWorkoutRecord | undefined;
  days: WorkoutDay[];
  programId: string;
  equipment: EquipmentId[];
  gymId: string;
}): ActiveWorkoutRecord | null {
  const { focus, dayId, active, days, programId, equipment, gymId } = options;
  if (dayId) {
    if (active?.session.workoutDayId === dayId) return active;
    const day = days.find((item) => item.id === dayId);
    if (day) return activeFromDay(day, gymId, programId);
  }
  if (focus) {
    if (active?.focusId === focus) return active;
    return activeFromFocus(focus, equipment, gymId);
  }
  return active ?? null;
}

export function activeFromFocus(focus: string, equipment: EquipmentId[], gymId: string): ActiveWorkoutRecord | null {
  const muscles = FOCUS[focus];
  if (!muscles) return null;
  const owned = new Set(equipment);
  const matches = EXERCISES.filter(
    (exercise) =>
      exercise.primaryMuscles.some((muscle) => muscles.includes(muscle)) &&
      exercise.equipment.every((item) => owned.has(item)),
  ).slice(0, 4);
  if (matches.length === 0) return null;
  const slots = matches.map((exercise) => ({
    exerciseId: exercise.id,
    sets: 3,
    repRange: exercise.repRanges.hypertrophy,
    restSeconds: 90,
  }));
  const session = blankSession(gymId, `quick-${focus}`);
  session.exercises = slots.map((slot) => ({
    exerciseId: slot.exerciseId,
    performedExerciseId: slot.exerciseId,
    wasSwapped: false,
    sets: [],
  }));
  return {
    id: "current",
    exerciseIndex: 0,
    restStartedAt: null,
    restDurationSeconds: 90,
    draftWeightKg: starterWeightKg(slots[0]!.exerciseId),
    draftReps: slots[0]!.repRange.min,
    slots,
    session,
    headline: "quick",
    programLabel: focus,
    focusId: focus,
  };
}
