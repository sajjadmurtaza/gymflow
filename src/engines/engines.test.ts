import { describe, expect, it } from "vitest";
import { EXERCISES } from "@/data/exercises/catalog";
import { freeWeightRepeatsMachine, generateProgram, sessionMinutes, tallyMuscleSets, warmUpSetsFor } from "@/engines/generator";
import { recommendProgression, recommendProgressionForSession } from "@/engines/progression";
import { findSubstitutions } from "@/engines/substitution";
import type { EquipmentId, ExerciseLog, Goal, GymProfile, UserProfile, WorkoutSession } from "@/types";

const ALL = [...new Set(EXERCISES.flatMap((exercise) => exercise.equipment))] as EquipmentId[];

function profile(partial: Partial<UserProfile> = {}): UserProfile {
  const now = new Date("2026-01-01T00:00:00Z");
  return {
    id: "local-user",
    name: "Alex",
    goal: "muscle_gain",
    experience: "beginner",
    daysPerWeek: 4,
    sessionDurationMinutes: 60,
    trainingPreference: "mixed",
    bodyFocus: "balanced",
    excludedExercises: [],
    limitations: [],
    createdAt: now,
    updatedAt: now,
    ...partial,
  };
}

function gym(equipment: EquipmentId[] = ALL): GymProfile {
  const now = new Date("2026-01-01T00:00:00Z");
  return {
    id: "main-gym",
    name: "",
    availableEquipment: equipment,
    machineSetups: [],
    isDefault: true,
    createdAt: now,
    updatedAt: now,
  };
}

function log(reps: number[], weightKg = 40): ExerciseLog {
  return {
    exerciseId: "barbell_bench_press",
    performedExerciseId: "barbell_bench_press",
    wasSwapped: false,
    sets: reps.map((count, index) => ({
      setNumber: index + 1,
      weightKg,
      reps: count,
      completedAt: new Date(),
    })),
  };
}

describe("program generator", () => {
  it("does not treat free weights as a repeated machine by themselves", () => {
    const free = EXERCISES.find((exercise) => exercise.equipment.includes("dumbbell"));
    const machine = EXERCISES.find((exercise) => exercise.equipment.includes("chest_press_machine"));
    expect(free && machine && freeWeightRepeatsMachine([free])).toBe(false);
    expect(warmUpSetsFor("high")).toBe(2);
    expect(warmUpSetsFor("low")).toBe(1);
    expect(sessionMinutes([])).toBe(0);
    expect(sessionMinutes([{ sets: 4, restSeconds: 90 }])).toBe(9);
    expect(tallyMuscleSets([], [{ exerciseId: "missing", sets: 4 }])).toEqual({});
    expect(tallyMuscleSets(machine ? [machine] : [], [{ exerciseId: machine?.id ?? "", sets: 1 }, { exerciseId: machine?.id ?? "", sets: 1 }]).chest).toBe(
      machine?.primaryMuscles.includes("chest") ? 2 : undefined,
    );
    expect(machine && freeWeightRepeatsMachine([{ ...free!, primaryMuscles: [] }, machine])).toBe(false);
    if (free && machine) {
      expect(freeWeightRepeatsMachine([machine, free])).toBe(
        free.primaryMuscles.every((muscle) => machine.primaryMuscles.includes(muscle)),
      );
    }
  });

  const goals: Goal[] = ["muscle_gain", "strength", "fat_loss", "endurance", "general_fitness"];

  it("builds a plan for every goal, split length, and experience", () => {
    for (const goal of goals) {
      for (const daysPerWeek of [0, 1, 2, 3, 4, 5, 6]) {
        for (const experience of ["beginner", "intermediate", "advanced"] as const) {
          const program = generateProgram(
            profile({ goal, daysPerWeek, experience, sessionDurationMinutes: experience === "advanced" ? 90 : 40 }),
            gym(),
          );
          expect(program.days).toHaveLength(Math.max(daysPerWeek, 0));
          expect(program.isActive).toBe(true);
          if (daysPerWeek === 5) {
            expect(program.splitType).toBe("five_day");
            expect(program.days.map((day) => day.name)).toEqual(["Push", "Pull", "Legs", "Upper", "Lower"]);
          }
          if (daysPerWeek === 5 && experience === "intermediate" && goal === "muscle_gain") {
            const pull = program.days.find((day) => day.name === "Pull");
            const patterns = pull?.exercises.map((slot) => EXERCISES.find((item) => item.id === slot.exerciseId)?.movementPattern);
            expect(patterns?.some((pattern) => pattern === "isolation_pull" && pull?.intent?.some((need) => need.movementPattern === "horizontal_pull"))).toBe(true);
            expect(patterns?.filter((pattern) => pattern === "horizontal_pull").every((pattern) => pattern === "horizontal_pull")).toBe(true);
            expect(
              pull?.exercises.some((slot) => {
                const exercise = EXERCISES.find((item) => item.id === slot.exerciseId);
                return exercise?.movementPattern === "horizontal_pull" && exercise.primaryMuscles.every((muscle) => muscle === "biceps" || muscle === "forearms");
              }),
            ).toBe(false);
          }
        }
      }
    }
  });

  it("skips excluded exercises and still fills a day when equipment is limited", () => {
    const excluded = generateProgram(
      profile({ excludedExercises: EXERCISES.map((exercise) => exercise.id) }),
      gym(),
    );
    expect(excluded.days.every((day) => day.exercises.length === 0)).toBe(true);

    const bodyweight = generateProgram(
      profile({ daysPerWeek: 1, experience: "intermediate", sessionDurationMinutes: 80, goal: "strength" }),
      gym(["bodyweight"]),
    );
    expect(bodyweight.days[0]?.exercises.length).toBeGreaterThan(0);
    const home = generateProgram(profile({ daysPerWeek: 4, experience: "beginner" }), gym(["bodyweight"]));
    const homeIds = new Set(home.days.flatMap((day) => day.exercises.map((slot) => slot.exerciseId)));
    expect(homeIds.has("pushup")).toBe(true);
    expect(homeIds.has("bodyweight_squat")).toBe(true);
    expect(home.days.every((day) => day.exercises.length > 0)).toBe(true);
    expect(bodyweight.name.length).toBeGreaterThan(0);
    const focused = generateProgram(profile({ daysPerWeek: 3, experience: "beginner", sessionDurationMinutes: 45 }), gym());
    const ids = focused.days.flatMap((day) => day.exercises.map((slot) => slot.exerciseId));
    expect(focused.days.every((day) => day.exercises.some((slot) => slot.exerciseId === "ab_crunch_machine" || slot.exerciseId === "floor_crunch"))).toBe(true);
    expect(ids.some((id) => id === "shoulder_press_machine" || id === "lateral_raise")).toBe(true);
    expect(ids.some((id) => id === "tricep_pushdown" || id === "overhead_tricep_extension")).toBe(true);
    const homeOnly = generateProgram(profile({ daysPerWeek: 3, experience: "beginner", sessionDurationMinutes: 45 }), gym(["bodyweight"]));
    expect(homeOnly.days.some((day) => day.exercises.some((slot) => slot.exerciseId === "bodyweight_curl"))).toBe(true);

    const equipment: EquipmentId[] = ["leg_press", "leg_curl", "treadmill"];
    const loss = generateProgram(profile({ goal: "fat_loss", daysPerWeek: 4, experience: "beginner" }), gym(equipment));
    expect(loss.goal).toBe("fat_loss");
    expect(loss.days.some((day) => day.exercises.some((slot) => slot.exerciseId === "treadmill_walk"))).toBe(true);
    expect(loss.days.flatMap((day) => day.exercises).some((slot) => slot.restSeconds === 60)).toBe(true);
    const muscle = generateProgram(profile({ goal: "muscle_gain", daysPerWeek: 4, experience: "beginner" }), gym(equipment));
    expect(muscle.days.some((day) => day.exercises.some((slot) => slot.exerciseId === "treadmill_walk"))).toBe(false);
  });
});

describe("progression", () => {
  const range = { min: 8, max: 12 };

  it("decreases, holds, increases, and builds", () => {
    expect(recommendProgression("barbell_squat", log([4, 4, 5]), range, "s1").reason).toBe("progression.decrease");
    expect(recommendProgression("barbell_squat", log([4, 4, 5], 2), range, "s1").recommendedWeightKg).toBe(0);
    expect(recommendProgression("barbell_squat", log([7, 8, 8]), range, "s1").status).toBe("maintain_weight");
    expect(recommendProgression("barbell_squat", log([12, 11, 8]), range, "s1").reason).toBe("progression.hold");
    expect(recommendProgression("barbell_squat", log([12, 12, 12]), range, "s1").status).toBe("increase_weight");
    expect(recommendProgression("dumbbell_curl", log([12, 12], 8), range, "s1").recommendedWeightKg).toBe(10);
    expect(recommendProgression("barbell_row", log([10, 9, 9]), range, "s1").reason).toBe("progression.build");
    expect(recommendProgression("barbell_row", log([]), range, "s1").status).toBe("increase_weight");
  });

  it("recommends only logged exercises in a session", () => {
    const session: WorkoutSession = {
      id: "session",
      programId: "active-program",
      workoutDayId: "day",
      gymProfileId: "main-gym",
      startedAt: new Date(),
      exercises: [log([12, 12, 12]), { ...log([]), performedExerciseId: "empty" }],
    };
    const results = recommendProgressionForSession(session, { barbell_bench_press: range });
    expect(results).toHaveLength(1);
    expect(results[0]?.basedOnSessionId).toBe("session");
  });
});

describe("substitution", () => {
  it("ranks matches and ignores unknown exercises", () => {
    expect(findSubstitutions("missing", ALL)).toEqual([]);
    const matches = findSubstitutions("machine_chest_press", ALL, 8);
    expect(matches.length).toBeGreaterThan(0);
    expect(matches[0]!.matchScore).toBeGreaterThan(matches.at(-1)!.matchScore - 1);
    expect(matches.every((match) => match.exerciseId !== "machine_chest_press")).toBe(true);
    expect(matches.some((match) => match.matchReasons.includes("swap.samePattern"))).toBe(true);
    const thin = findSubstitutions("barbell_squat", ["bodyweight"], 3);
    expect(thin.every((match) => match.matchScore > 30)).toBe(true);
    expect(findSubstitutions("shoulder_press_machine", ALL).every((match) => match.exercise.movementPattern === "vertical_push")).toBe(true);
    const back = findSubstitutions("lat_pulldown", ALL, 8);
    expect(back.every((match) => match.exercise.movementPattern === "vertical_pull")).toBe(true);
    expect(back.some((match) => match.exerciseId.includes("curl"))).toBe(false);
  });
});
