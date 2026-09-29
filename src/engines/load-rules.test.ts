import { describe, expect, it } from "vitest";
import { getExercise } from "@/data/exercises/catalog";
import { generateProgram } from "@/engines/generator";
import {
  DEFAULT_WORKING_SETS,
  clampWorkingSets,
  equipmentKind,
  getExerciseLoadRules,
  isValidIncrement,
  loggedSetProblems,
  validateRestSeconds,
  validateSet,
} from "@/engines/load-rules";
import type { GymProfile, UserProfile } from "@/types";

function profile(): UserProfile {
  const now = new Date("2026-01-01T00:00:00Z");
  return {
    id: "local-user",
    name: "Alex",
    goal: "muscle_gain",
    experience: "intermediate",
    daysPerWeek: 3,
    sessionDurationMinutes: 60,
    trainingPreference: "mixed",
    bodyFocus: "balanced",
    excludedExercises: [],
    limitations: [],
    createdAt: now,
    updatedAt: now,
  };
}

function gym(): GymProfile {
  const now = new Date("2026-01-01T00:00:00Z");
  return {
    id: "main-gym",
    name: "My Gym",
    availableEquipment: ["dumbbell", "barbell", "bench"],
    machineSetups: [],
    isDefault: true,
    createdAt: now,
    updatedAt: now,
  };
}

describe("set validation", () => {
  it("uses 4 working sets unless the exercise sets a band", () => {
    const program = generateProgram(profile(), gym());
    const sets = program.days.flatMap((day) => day.exercises.map((slot) => slot.sets));
    expect(DEFAULT_WORKING_SETS).toBe(4);
    expect(sets.every((count) => count === 4)).toBe(true);
    expect(program.days.flatMap((day) => day.exercises).some((slot) => slot.repRange.min !== slot.repRange.max || slot.repRange.min !== 4)).toBe(true);
  });

  it("rejects a 600 kg dumbbell row and keeps the typed value out of the result", () => {
    const exercise = getExercise("single_arm_dumbbell_row");
    const result = validateSet({ exercise: exercise!, weight: 600, reps: 8 });
    expect(result.valid).toBe(false);
    expect(result.rules.loadMeaning).toBe("per_side");
    expect(result.rules.maxWeight).toBe(200);
    expect(result.errors[0]).toMatchObject({ field: "weight", code: "above_max", limit: 200 });
  });

  it("rejects a 300 kg deadlift and an off-step barbell load", () => {
    const exercise = getExercise("barbell_deadlift");
    expect(validateSet({ exercise: exercise!, weight: 300, reps: 5 }).errors[0]).toMatchObject({ code: "above_max", limit: 200 });
    expect(validateSet({ exercise: exercise!, weight: 1, reps: 5 }).valid).toBe(true);
    expect(validateSet({ exercise: exercise!, weight: 200, reps: 5 }).valid).toBe(true);
    expect(validateSet({ exercise: exercise!, weight: 0, reps: 5 }).errors[0]?.code).toBe("below_min");
    expect(validateSet({ exercise: exercise!, weight: 73.184, reps: 5 }).errors[0]?.code).toBe("increment");
    expect(isValidIncrement(22.5, 2.5)).toBe(true);
  });

  it("accepts a machine press inside the machine cap", () => {
    const exercise = getExercise("machine_chest_press");
    expect(validateSet({ exercise: exercise!, weight: 40, reps: 10 }).valid).toBe(true);
    expect(getExerciseLoadRules(exercise!).equipmentType).toBe("machine");
  });

  it("lets a gym raise the dumbbell cap without changing the exercise", () => {
    const exercise = getExercise("single_arm_dumbbell_row");
    const raised = { dumbbell: { maxWeight: 70 } };
    expect(validateSet({ exercise: exercise!, weight: 70, reps: 8, gymLimits: raised }).valid).toBe(true);
    expect(validateSet({ exercise: exercise!, weight: 71, reps: 8, gymLimits: raised }).valid).toBe(false);
  });

  it("checks each tracking type on its own fields", () => {
    const pullUp = getExercise("pull_up");
    expect(validateSet({ exercise: { ...pullUp!, trackingType: "bodyweight_reps" }, weight: 10, reps: 5 }).errors[0]?.code).toBe("external");
    expect(validateSet({ exercise: { ...pullUp!, trackingType: "bodyweight_reps" }, weight: 0, reps: 5 }).valid).toBe(true);
    const walk = getExercise("treadmill_walk");
    expect(validateSet({ exercise: walk!, durationMinutes: 20 }).valid).toBe(true);
    expect(validateSet({ exercise: walk!, durationMinutes: 400 }).valid).toBe(false);
    expect(validateSet({ exercise: { equipment: ["machine"], equipmentType: "machine", trackingType: "assisted_reps" }, assistanceKg: 30, reps: 8 }).valid).toBe(true);
    expect(validateSet({ exercise: { equipment: ["dumbbell"], equipmentType: "dumbbell", trackingType: "weight_distance" }, weight: 24, distanceMeters: 40 }).valid).toBe(true);
    expect(validateSet({ exercise: pullUp!, weight: 0, reps: 0 }).valid).toBe(false);
  });

  it("blocks a saved session that already contains an impossible set", () => {
    const problems = loggedSetProblems(
      {
        exercises: [
          { performedExerciseId: "single_arm_dumbbell_row", sets: [{ weightKg: 600, reps: 8 }] },
        ],
      },
      (id) => getExercise(id),
    );
    expect(problems[0]?.code).toBe("above_max");
    expect(loggedSetProblems({ exercises: [{ performedExerciseId: "missing", sets: [{ weightKg: 20, reps: 8 }] }] }, () => undefined)[0]?.code).toBe("external");
    expect(loggedSetProblems({ exercises: [{ performedExerciseId: "machine_chest_press", sets: [{ weightKg: 40, reps: 8 }] }] }, (id) => getExercise(id))).toEqual([]);
  });

  it("covers the remaining input bounds", () => {
    expect(clampWorkingSets(0)).toBe(1);
    expect(clampWorkingSets(12)).toBe(10);
    expect(clampWorkingSets(1, { min: 3, max: 5 })).toBe(3);
    expect(clampWorkingSets(9, { min: 3, max: 5 })).toBe(5);
    expect(isValidIncrement(1, 0)).toBe(false);
    expect(validateRestSeconds(0).valid).toBe(true);
    expect(validateRestSeconds(601).valid).toBe(false);
    expect(validateRestSeconds(1.5).errors[0]?.code).toBe("increment");
    expect(equipmentKind({ equipment: ["bench"] })).toBe("bodyweight");
    expect(equipmentKind({})).toBe("bodyweight");
    const row = getExercise("single_arm_dumbbell_row")!;
    const raised = getExerciseLoadRules(row, { dumbbell: { minWeight: 2, step: 2 } });
    expect(raised.minWeight).toBe(2);
    expect(raised.step).toBe(2);
    expect(getExerciseLoadRules({ equipment: ["dumbbell"], loadMeaning: "per_side" }).loadMeaning).toBe("per_side");
    expect(validateSet({ exercise: row, weight: -1, reps: 8 }).errors[0]?.code).toBe("negative");
    expect(validateSet({ exercise: { ...row, loadRules: { minWeight: 10 } }, weight: 4, reps: 8 }).errors[0]?.code).toBe("below_min");
    expect(validateSet({ exercise: row, reps: 8 }).errors[0]?.code).toBe("below_min");
    expect(validateSet({ exercise: row, weight: Number.NaN, reps: 8 }).errors[0]?.code).toBe("below_min");
    expect(validateSet({ exercise: { equipment: ["bodyweight"], trackingType: "distance" }, distanceMeters: 400 }).valid).toBe(true);
    expect(validateSet({ exercise: { equipment: ["bodyweight"], trackingType: "distance" } }).valid).toBe(false);
    expect(validateSet({ exercise: { equipment: ["dumbbell"], equipmentType: "dumbbell", trackingType: "weight_distance" }, weight: 20 }).valid).toBe(false);
    expect(validateSet({ exercise: getExercise("treadmill_walk")!, reps: 10 }).valid).toBe(true);
    expect(validateSet({ exercise: getExercise("treadmill_walk")!, durationMinutes: 10, distanceMeters: 1.5 }).valid).toBe(false);
    expect(validateSet({ exercise: getExercise("treadmill_walk")!, durationMinutes: 10, distanceMeters: 0 }).valid).toBe(true);
    expect(validateSet({ exercise: { equipment: ["lat_pulldown"], trackingType: "assisted_reps" }, weight: 20, reps: 8 }).valid).toBe(true);
    expect(validateSet({ exercise: { equipment: ["bodyweight"], loadRules: { allowsExternalLoad: true, maxWeight: 20, step: 1 }, trackingType: "bodyweight_reps" }, weight: 10, reps: 8 }).valid).toBe(true);
    expect(validateSet({ exercise: { equipment: ["bodyweight"], trackingType: "reps_only" }, weight: 0 }).errors[0]?.field).toBe("reps");
    expect(validateSet({ exercise: { equipment: ["barbell"] }, weight: 20, reps: 8.5 }).errors.some((issue) => issue.code === "increment")).toBe(true);
    expect(validateSet({ exercise: { equipment: ["barbell"] }, weight: 20 }).errors[0]?.field).toBe("reps");
    expect(validateSet({ exercise: getExercise("treadmill_walk")! }).valid).toBe(false);
    expect(validateSet({ exercise: { ...getExercise("pull_up")!, trackingType: "bodyweight_reps" }, reps: 8 }).valid).toBe(true);
    expect(validateSet({ exercise: { equipment: ["lat_pulldown"], trackingType: "assisted_reps" }, reps: 8 }).errors[0]?.field).toBe("assistance");
  });
});
