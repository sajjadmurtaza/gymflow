import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import { db } from "@/db";
import { getExercise } from "@/data/exercises/catalog";
import { getEligibleExercises, generateProgram } from "@/engines/generator";
import { findSubstitutions } from "@/engines/substitution";
import { cancelFast, fastCheckedIn, startFastHours } from "@/services/lifestyle";
import { nextPlanAction } from "@/services/session-plan";
import { customReady, rebuildProgram } from "@/services/storage";
import type { CustomExercise, EquipmentId, GymProfile, UserProfile } from "@/types";

function profile(partial: Partial<UserProfile> = {}): UserProfile {
  const now = new Date("2026-01-01T00:00:00Z");
  return {
    id: "local-user",
    name: "Alex",
    goal: "muscle_gain",
    experience: "beginner",
    daysPerWeek: 5,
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

function gym(equipment: EquipmentId[]): GymProfile {
  const now = new Date("2026-01-01T00:00:00Z");
  return {
    id: "main-gym",
    name: "My Gym",
    availableEquipment: equipment,
    machineSetups: [],
    isDefault: true,
    createdAt: now,
    updatedAt: now,
  };
}

describe("frozen domain rules", () => {
  beforeEach(async () => {
    await db.delete();
    await db.open();
  });

  it("keeps a beginner with a barbell off the conventional deadlift", () => {
    const ids = getEligibleExercises({ equipmentIds: ["barbell"], experience: "beginner" }).map((exercise) => exercise.id);
    expect(ids).not.toContain("barbell_deadlift");
  });

  it("lets someone with experience deadlift when a barbell is available", () => {
    const ids = getEligibleExercises({ equipmentIds: ["barbell"], experience: "intermediate" }).map((exercise) => exercise.id);
    expect(ids).toContain("barbell_deadlift");
  });

  it("keeps one dumbbell row when the two-arm and single-arm versions both fit", () => {
    const program = generateProgram(profile({ experience: "intermediate" }), gym(["dumbbell", "bench", "bodyweight"]));
    for (const day of program.days) {
      const ids = day.exercises.map((slot) => slot.exerciseId);
      expect(ids.includes("dumbbell_row") && ids.includes("single_arm_dumbbell_row")).toBe(false);
    }
    expect(program.days.some((day) => day.exercises.some((slot) => slot.exerciseId === "dumbbell_row" || slot.exerciseId === "single_arm_dumbbell_row"))).toBe(true);
  });

  it("does not fill a horizontal pull with a dumbbell curl", () => {
    const program = generateProgram(profile({ experience: "intermediate" }), gym(["dumbbell", "cable_station", "barbell"]));
    const pull = program.days.find((day) => day.name === "Pull");
    const horizontal = pull?.exercises.filter((slot) => getExercise(slot.exerciseId)?.movementPattern === "horizontal_pull") ?? [];
    expect(horizontal.length).toBeGreaterThan(0);
    for (const slot of horizontal) expect(slot.exerciseId).not.toContain("curl");
  });

  it("keeps a busy lat pulldown replacement as a vertical pull", () => {
    const matches = findSubstitutions("lat_pulldown", ["cable", "machine", "dumbbell", "bodyweight"]);
    expect(matches.length).toBeGreaterThan(0);
    for (const match of matches) expect(getExercise(match.exerciseId)?.movementPattern).toBe("vertical_pull");
  });

  it("leaves a started workout alone when the catalog input no longer fits", () => {
    expect(nextPlanAction(true, false)).toBe("keep-session");
    expect(nextPlanAction(false, false)).toBe("regenerate");
  });

  it("regenerates the next plan after the catalog snapshot is stale", async () => {
    const built = await rebuildProgram(profile({ daysPerWeek: 5 }), ["dumbbell", "bodyweight"]);
    expect(built.schedule).toMatchObject({ monday: "push", tuesday: "pull", wednesday: "legs", friday: "upper", saturday: "lower" });
    const stale = { ...built, generationSnapshot: { ...built.generationSnapshot!, catalogVersion: 0 } };
    expect(nextPlanAction(false, stale.generationSnapshot.catalogVersion === built.generationSnapshot?.catalogVersion)).toBe("regenerate");
  });

  it("keeps a cancelled fast and leaves it out of completed fasts", async () => {
    const started = await startFastHours(16);
    await cancelFast(started.id);
    await cancelFast(started.id);
    await cancelFast("missing");
    const rows = await db.fastingSessions.toArray();
    expect(rows).toHaveLength(1);
    expect(rows[0]?.status).toBe("cancelled");
    expect(rows[0]?.cancelledAt).toBeTypeOf("number");
    expect(fastCheckedIn(rows)).toBe(false);
  });

  it("keeps a form guide as a list of positions", () => {
    const curl = getExercise("preacher_curl");
    const deadlift = getExercise("barbell_deadlift");
    expect(curl?.formGuide?.positions.map((position) => position.key)).toEqual(["setup", "start", "curl", "return"]);
    expect(curl?.formGuide?.overviewImage).toBe("/exercise-guides/preacher-curl/overview.webp");
    expect(getExercise("machine_chest_press")?.formGuide?.overviewImage).toBe("/exercise-guides/machine-chest-press/overview.webp");
    expect(deadlift?.formGuide?.overviewImage).toBeUndefined();
    expect(deadlift?.formGuide?.positions.length).toBe(5);
  });

  it("stores a single-arm row load as one side", () => {
    const row = getExercise("single_arm_dumbbell_row");
    expect(row?.unilateral).toBe(true);
    expect(row?.loadMeaning).toBe("per_side");
  });

  it("keeps an unapproved custom exercise out of a generated workout", async () => {
    const draft: CustomExercise = {
      id: "custom-row",
      name: "My row",
      source: "custom",
      movementPattern: "horizontal_pull",
      primaryMuscles: ["lats"],
      equipment: ["dumbbell"],
      trackingType: "weight_reps",
      allowInPlans: false,
      createdAt: new Date(),
    };
    await db.customExercises.put(draft);
    expect(customReady(draft)).toBe(false);
    const built = await rebuildProgram(profile({ daysPerWeek: 3, experience: "intermediate" }), ["dumbbell", "bodyweight"]);
    expect(built.days.flatMap((day) => day.exercises).some((slot) => slot.exerciseId === "custom-row")).toBe(false);
    expect(built.generationSnapshot?.allowedCustomExerciseIds).not.toContain("custom-row");
  });
});
