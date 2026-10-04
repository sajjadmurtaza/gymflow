import "fake-indexeddb/auto";
import { describe, expect, it } from "vitest";
import { EXERCISES, getExercise } from "@/data/exercises/catalog";
import { db, getActiveProgram, getDefaultGymProfile, getLastSessionForDay, getPersonalBest, saveSession } from "@/db";
import { repRangeFor } from "@/engines/generator";
import {
  alignOpenWorkout,
  usableReps,
  activeFromDay,
  activeFromFocus,
  activeFromRecovery,
  chooseSession,
  headlineFor,
  localizePlanName,
  machinesForFocus,
  accessoryBand,
  getBestSet,
  sessionPrs,
  getLastPerformedAt,
  getPreviousSet,
  nextPlanAction,
  previousLoad,
  previousPerformance,
  restartWorkout,
  programFits,
  withDefaultPrescription,
  slotRole,
  readWorkoutSlug,
  recoveryExercises,
  seedOpenLoad,
  workoutPathForDay,
  workoutPathForFocus,
} from "@/services/session-plan";
import { daysAgo, summarizeSessions, trainedMinutes, weekTraining } from "@/services/stats";
import { elapsedMs, elapsedSeconds, formatClock, heldElapsedMs, remainingMinutes, remainingMs, restRemaining, snapToStep, starterWeightKg, weightStep } from "@/services/timing";
import {
  adviceDay,
  adviceTimerStart,
  allowedCustomIds,
  customReady,
  clearActive,
  dismissAdviceId,
  dismissCoach,
  loadActive,
  loadCoachDismissed,
  loadDismissedAdvice,
  loadHistory,
  loadHistorySince,
  loadGym,
  loadProgram,
  loadProfile,
  mondayIndex,
  saveGym,
  rebuildProgram,
  weekdaysFor,
  resetApplication,
  saveActive,
  saveCompleted,
  saveCustomExercise,
  saveProfile,
  MACHINE_SETUP_CAP,
  STORED_NOTE_LIMIT,
} from "@/services/storage";
import type { EquipmentId, WorkoutDay, WorkoutSession } from "@/types";

describe("timing and history math", () => {
  it("counts rest, elapsed time, and remaining minutes", () => {
    expect(restRemaining(null, 90, 1_000)).toBeNull();
    expect(restRemaining(1_000, 90, 31_000)).toBe(60);
    expect(restRemaining(1_000, 10, 20_000)).toBe(0);
    expect(elapsedSeconds(1_000, 62_000)).toBe(61);
    expect(elapsedMs(5_000, 1_000)).toBe(0);
    expect(elapsedMs(1_000, 5_000)).toBe(4_000);
    expect(heldElapsedMs(1_000, 11_000, { pausedAt: 6_000 })).toBe(5_000);
    expect(heldElapsedMs(1_000, 11_000, { totalPausedMs: 3_000 })).toBe(7_000);
    expect(remainingMs(5_000, 1_000)).toBe(4_000);
    expect(remainingMs(1_000, 5_000)).toBe(0);
    expect(formatClock(61)).toBe("01:01");
    expect(weightStep("dumbbell_curl")).toBe(0.5);
    expect(weightStep("machine_chest_press")).toBe(0.5);
    expect(weightStep("lat_pulldown")).toBe(0.5);
    expect(weightStep("leg_press")).toBe(0.5);
    expect(weightStep("hack_squat")).toBe(0.5);
    expect(weightStep("pec_deck_fly")).toBe(0.5);
    expect(weightStep("cable_row")).toBe(0.5);
    expect(weightStep("barbell_squat")).toBe(0.5);
    expect(weightStep("not-a-lift")).toBe(0.5);
    expect(starterWeightKg("dumbbell_curl")).toBe(6);
    expect(starterWeightKg("preacher_curl")).toBe(6);
    expect(snapToStep("preacher_curl", 6)).toBe(6);
    expect(snapToStep("preacher_curl", 6.2)).toBe(6);
    expect(snapToStep("preacher_curl", 10)).toBe(10);
    expect(snapToStep("preacher_curl", 888343843848)).toBe(888343843848);
    expect(snapToStep("preacher_curl", Number.NaN)).toBe(6);
    expect(starterWeightKg("barbell_squat")).toBe(20);
    expect(starterWeightKg("deadlift")).toBe(20);
    expect(starterWeightKg("pushup")).toBe(0);
    expect(starterWeightKg("pull_up")).toBe(0);
    expect(starterWeightKg("dips")).toBe(0);
    expect(snapToStep("pushup", Number.NaN)).toBe(0);
    expect(snapToStep("pull_up", Number.NaN)).toBe(0);
    expect(snapToStep("dips", Number.NaN)).toBe(0);
    expect(starterWeightKg("treadmill_walk")).toBe(0);
    expect(starterWeightKg("bike_cycle")).toBe(0);
    expect(starterWeightKg("back_extension_raise")).toBe(0);
    expect(starterWeightKg("lat_pulldown")).toBe(15);
    expect(starterWeightKg("floor_row")).toBe(0);
    expect(starterWeightKg("superman_raise")).toBe(0);
    expect(starterWeightKg("not-a-lift")).toBe(15);
    const slot = { exerciseId: "a", sets: 2, repRange: { min: 8, max: 12 }, restSeconds: 60 };
    const minutes = remainingMinutes([slot, slot], 1, 0, 30);
    expect(minutes).toBeGreaterThan(0);
    expect(remainingMinutes([slot], 0, 5, 0)).toBe(1);
    expect(remainingMinutes([{ ...slot, sets: 4, restSeconds: 90 }], 0, 0, 0)).toBe(9);
    expect(remainingMinutes([slot, slot, slot], 0, 1, 0)).toBeGreaterThan(1);
  });

  it("summarizes completed sessions and ignores open ones", () => {
    const done: WorkoutSession = {
      id: "done",
      programId: "active-program",
      workoutDayId: "day",
      gymProfileId: "main-gym",
      startedAt: new Date("2026-09-20T10:00:00Z"),
      completedAt: new Date("2026-09-20T11:00:00Z"),
      exercises: [],
    };
    const open: WorkoutSession = { ...done, id: "open", completedAt: undefined };
    const stats = summarizeSessions([done, open], new Date("2026-09-26T12:00:00Z"));
    expect(stats.total).toBe(1);
    expect(stats.hours).toBe(1);
    expect(trainedMinutes({ ...done, completedAt: new Date("2026-09-21T10:00:00Z") })).toBe(0);
    const worked = new Date("2026-09-20T10:08:00Z");
    expect(
      trainedMinutes({
        ...done,
        completedAt: new Date("2026-09-20T22:00:00Z"),
        exercises: [
          {
            exerciseId: "leg_press",
            performedExerciseId: "leg_press",
            wasSwapped: false,
            sets: [{ setNumber: 1, weightKg: 40, reps: 10, completedAt: worked }],
          },
        ],
      }),
    ).toBe(8);
    expect(trainedMinutes({ ...done, exercises: [{ exerciseId: "leg_press", performedExerciseId: "leg_press", wasSwapped: false, sets: [{ setNumber: 1, weightKg: 40, reps: 10, completedAt: new Date("2026-09-20T10:50:00Z") }] }] })).toBe(60);
    expect(trainedMinutes({ ...done, pausedMs: 10 * 60_000 })).toBe(50);
    expect(stats.last?.id).toBe("done");
    const weekday: WorkoutSession = {
      ...done,
      id: "wed",
      completedAt: new Date("2026-09-23T10:00:00Z"),
    };
    expect(summarizeSessions([weekday], new Date("2026-09-26T12:00:00Z")).thisWeek).toBe(1);
    expect(summarizeSessions([{ ...done, startedAt: new Date(0) }]).minutes).toBe(0);
    expect(daysAgo("", new Date("2026-09-26T12:00:00Z"))).toBeGreaterThan(0);
    expect(daysAgo(done.completedAt!, new Date("2026-09-26T12:00:00Z"))).toBe(6);
    expect(daysAgo("2020-01-01", new Date("2026-09-26"))).toBeGreaterThan(1000);
    expect(summarizeSessions([])).toMatchObject({ total: 0, last: null });
    const lift: WorkoutSession = {
      ...done,
      id: "lift",
      startedAt: new Date("2026-09-23T10:00:00Z"),
      completedAt: new Date("2026-09-23T10:30:00Z"),
      exercises: [
        { exerciseId: "leg_press", performedExerciseId: "leg_press", wasSwapped: false, sets: [{ setNumber: 1, weightKg: 40, reps: 10, completedAt: new Date("2026-09-23T10:20:00Z") }] },
        { exerciseId: "empty", performedExerciseId: "empty", wasSwapped: false, sets: [{ setNumber: 1, weightKg: 0, reps: 0, completedAt: new Date("2026-09-23T10:22:00Z") }] },
      ],
    };
    expect(weekTraining([done, open, lift], new Date("2026-09-26T12:00:00Z"))).toEqual({ workouts: 1, exercises: 1, minutes: 30 });
    expect(weekTraining([], new Date(2026, 8, 27))).toEqual({ workouts: 0, exercises: 0, minutes: 0 });
  });
});

describe("history readers", () => {
  const day = (muscles: WorkoutDay["targetMuscles"]): WorkoutDay => ({
    id: "day",
    name: "Day",
    exercises: [],
    estimatedDurationMinutes: 20,
    targetMuscles: muscles,
  });

  it("reads roles and the last session from history", () => {
    const pull = day(["upper_back", "lats"]);
    expect(slotRole(pull, { exerciseId: "missing" })).toBe("main");
    expect(slotRole(pull, { exerciseId: "dumbbell_curl", role: "accessory" })).toBe("accessory");
    expect(slotRole(pull, { exerciseId: "lat_pulldown" })).toBe("main");
    expect(slotRole(day(["biceps"]), { exerciseId: "dumbbell_curl" })).toBe("main");
    expect(slotRole(pull, { exerciseId: "dumbbell_curl" })).toBe("accessory");
    expect(slotRole(pull, { exerciseId: "floor_crunch" })).toBe("accessory");
    expect(slotRole(day(["chest"]), { exerciseId: "lat_pulldown" })).toBe("main");
    expect(accessoryBand(pull, { exerciseId: "lat_pulldown" })).toBe("main");
    expect(accessoryBand(pull, { exerciseId: "missing", role: "accessory" })).toBe("arm");
    expect(accessoryBand(pull, { exerciseId: "floor_crunch", role: "accessory" })).toBe("core");
    expect(accessoryBand(pull, { exerciseId: "dumbbell_curl", role: "accessory" })).toBe("arm");
    expect(accessoryBand(pull, { exerciseId: "single_arm_dumbbell_row", role: "accessory" })).toBe("back");
    expect(previousPerformance([], "lat_pulldown")).toBeNull();
    expect(getLastPerformedAt([], "lat_pulldown")).toBeNull();
    expect(getPreviousSet([], "lat_pulldown", 0)).toBeNull();
    expect(getBestSet([], "lat_pulldown")).toBeNull();
    const light = finishedWorkout(
      { session: { id: "s", programId: "p", workoutDayId: "d", gymProfileId: "g", startedAt: new Date("2026-09-01"), exercises: [] } },
      "lat_pulldown",
      "2026-09-01T10:00:00Z",
      [{ weightKg: 30, reps: 10 }],
    );
    const heavy = finishedWorkout(
      { session: light },
      "lat_pulldown",
      "2026-09-08T10:00:00Z",
      [
        { weightKg: 40, reps: 8 },
        { weightKg: 45, reps: 6 },
      ],
    );
    const bare = { ...light, id: "bare", completedAt: undefined, exercises: [] };
    const openLoad = { ...light, id: "open", completedAt: undefined };
    expect(previousPerformance([bare, openLoad], "lat_pulldown")?.at).toEqual(openLoad.startedAt);
    expect(previousPerformance([light, heavy], "lat_pulldown")?.sets).toHaveLength(2);
    expect(getLastPerformedAt([heavy], "lat_pulldown")?.toISOString()).toContain("2026-09-08");
    expect(getPreviousSet([heavy], "lat_pulldown", 1)?.weightKg).toBe(45);
    expect(getPreviousSet([heavy], "lat_pulldown", 4)).toBeNull();
    expect(getBestSet([{ ...light, exercises: [] }, heavy, light], "lat_pulldown")?.weightKg).toBe(45);
    expect(sessionPrs(heavy, [light])).toEqual([{ id: "lat_pulldown", weightKg: 45, reps: 6 }]);
    expect(sessionPrs(light, [heavy])).toEqual([]);
    expect(nextPlanAction(false, true)).toBe("keep-plan");
  });
});

describe("local storage", () => {
  it("saves a profile, a program, an active workout, and history", async () => {
    const now = new Date();
    await saveProfile({
      id: "other",
      name: "Alex",
      goal: "muscle_gain",
      experience: "beginner",
      daysPerWeek: 3,
      sessionDurationMinutes: 45,
      trainingPreference: "machines",
      bodyFocus: "balanced",
      excludedExercises: [],
      limitations: [],
      createdAt: now,
      updatedAt: now,
    });
    const saved = await loadProfile();
    expect(saved?.id).toBe("local-user");
    const program = await rebuildProgram(saved!, ["dumbbell", "bench", "chest_press_machine", "bodyweight"]);
    expect(program.days.length).toBe(3);
    expect(weekdaysFor(5)).toEqual([0, 1, 2, 4, 5]);
    expect(program.generationSnapshot?.catalogVersion).toBeGreaterThan(0);
    expect(program.generationSnapshot?.experience).toBe("beginner");
    expect(program.schedule?.monday).toBeTruthy();
    expect((await loadProgram())?.id).toBe("active-program");
    expect(mondayIndex(new Date(2026, 8, 27))).toBe(6);
    expect(mondayIndex(new Date(2026, 8, 28))).toBe(0);
    const gym = await loadGym();
    await saveGym({ ...gym!, name: "Main Gym" });
    await rebuildProgram({ ...saved!, daysPerWeek: 8 }, ["dumbbell"]);
    expect(machinesForFocus("missing")).toEqual([]);
    expect(machinesForFocus("chest").length).toBeGreaterThan(0);
    expect(workoutPathForDay(0)).toBe("/workout/monday");
    expect(workoutPathForDay(9)).toBe("/workout");
    expect(workoutPathForFocus("legs")).toBe("/workout/legs");
    expect(readWorkoutSlug(null).known).toBe(true);
    expect(readWorkoutSlug("monday").weekday).toBe(0);
    expect(readWorkoutSlug("recovery").focus).toBe("recovery");
    expect(readWorkoutSlug("chest").focus).toBe("chest");
    expect(readWorkoutSlug("nope").known).toBe(false);
    expect(programFits(program, ["dumbbell", "bench", "chest_press_machine", "bodyweight"])).toBe(true);
    expect(programFits(program, ["dumbbell", "bench", "chest_press_machine", "bodyweight"], "fat_loss")).toBe(false);
    expect(programFits({ ...program, goal: undefined }, ["dumbbell", "bench", "chest_press_machine", "bodyweight"])).toBe(true);
    expect(programFits({ ...program, days: [{ ...program.days[0]!, exercises: [{ ...program.days[0]!.exercises[0]!, exerciseId: "missing" }] }] }, ["dumbbell"])).toBe(false);
    expect(programFits({ ...program, days: [{ ...program.days[0]!, exercises: [{ ...program.days[0]!.exercises[0]!, sets: 1 }] }] }, ["dumbbell"])).toBe(false);
    expect(recoveryExercises([])).toEqual([]);
    expect(activeFromRecovery([], "main-gym")).toBeNull();
    const recovery = activeFromRecovery(["treadmill", "ab_crunch_machine"], "main-gym");
    expect(recovery?.focusId).toBe("recovery");
    expect(
      chooseSession({
        focus: "recovery",
        dayId: null,
        active: recovery ?? undefined,
        days: program.days,
        programId: program.id,
        equipment: ["treadmill", "ab_crunch_machine"],
        gymId: "main-gym",
      })?.id,
    ).toBe("current");
    expect(
      chooseSession({
        focus: null,
        dayId: "missing-day",
        weekday: 1,
        active: undefined,
        days: program.days,
        programId: program.id,
        equipment: [],
        gymId: "main-gym",
      }),
    ).toBeNull();
    expect(await getActiveProgram()).toBeTruthy();
    expect(await getDefaultGymProfile()).toBeTruthy();

    expect(activeFromDay({ ...program.days[0]!, exercises: [] }, "main-gym", program.id).draftReps).toBe(8);
    const active = activeFromDay(program.days[0]!, "main-gym", program.id);
    const noSlots = { ...active, slots: [] };
    expect(restartWorkout(noSlots)).toBe(noSlots);
    const midway = {
      ...active,
      exerciseIndex: 1,
      pausedAt: 5,
      totalPausedMs: 9,
      restStartedAt: 4,
      session: {
        ...active.session,
        exercises: active.session.exercises.map((item, index) =>
          index === 0
            ? { ...item, sets: [{ setNumber: 1, weightKg: 20, reps: 8, completedAt: new Date("2026-09-29T10:00:00") }] }
            : item,
        ),
      },
    };
    const restarted = restartWorkout(midway);
    expect(restarted.exerciseIndex).toBe(0);
    expect(restarted.pausedAt).toBeUndefined();
    expect(restarted.restStartedAt).toBeNull();
    expect(restarted.totalPausedMs).toBe(0);
    expect(restarted.session.completedAt).toBeUndefined();
    expect(restarted.session.exercises.every((item) => item.sets.length === 0)).toBe(true);
    expect(restarted.session.exercises[0]?.performedExerciseId).toBe(active.session.exercises[0]?.performedExerciseId);
    const bareRestart = restartWorkout({ ...midway, session: { ...midway.session, exercises: [] } });
    expect(bareRestart.draftReps).toBe(active.slots[0]!.repRange.min);
    expect(bareRestart.draftWeightKg).toBe(restarted.draftWeightKg);
    const exerciseId = active.slots[0]!.exerciseId;
    const earlier = finishedWorkout(active, exerciseId, "2026-09-01T10:00:00", [{ weightKg: 15, reps: 8 }]);
    const latest = finishedWorkout(active, exerciseId, "2026-09-20T10:00:00", [
      { weightKg: 20, reps: 8 },
      { weightKg: 22.5, reps: 6 },
    ]);
    expect(previousLoad([], exerciseId)).toBeNull();
    expect(previousLoad([earlier, latest], exerciseId)).toEqual({ weightKg: 22.5, reps: 6 });
    expect(previousLoad([{ ...earlier, completedAt: undefined }, { ...latest, completedAt: undefined }], exerciseId)).toEqual({
      weightKg: 22.5,
      reps: 6,
    });
    expect(previousLoad([latest], "missing")).toBeNull();
    const seeded = seedOpenLoad(active, [latest]);
    expect(seeded.draftWeightKg).toBe(22.5);
    expect(seeded.draftReps).toBe(6);
    const emptySlots = { ...active, slots: [] };
    expect(seedOpenLoad(emptySlots, [latest])).toBe(emptySlots);
    expect(seedOpenLoad({ ...active, exerciseIndex: 40 }, []).draftWeightKg).toBe(active.draftWeightKg);
    expect(seedOpenLoad({ ...active, session: { ...active.session, exercises: [] } }, [latest]).draftReps).toBe(6);
    const unnamed = {
      ...active,
      session: {
        ...active.session,
        exercises: active.session.exercises.map((item, index) =>
          index === 0 ? { ...item, performedExerciseId: undefined as unknown as string, sets: [] } : item,
        ),
      },
    };
    expect(seedOpenLoad(unnamed, [latest]).draftReps).toBe(6);
    expect(seedOpenLoad({ ...active, draftWeightKg: 30 }, [latest]).draftWeightKg).toBe(30);
    const logged = {
      ...active,
      session: {
        ...active.session,
        exercises: active.session.exercises.map((item, index) =>
          index === 0 ? { ...item, sets: latest.exercises[0]!.sets } : item,
        ),
      },
    };
    expect(seedOpenLoad(logged, [latest]).draftWeightKg).toBe(active.draftWeightKg);
    expect(
      chooseSession({
        focus: null,
        dayId: program.days[0]!.id,
        active,
        days: program.days,
        programId: program.id,
        equipment: [],
        gymId: "main-gym",
      }),
    ).toBe(active);
    const rebuilt = chooseSession({
      focus: null,
      dayId: "other-day",
      weekday: program.days[0]!.dayOfWeek,
      active: undefined,
      days: program.days,
      programId: program.id,
      equipment: [],
      gymId: "main-gym",
    });
    expect(rebuilt?.session.workoutDayId).toBe(program.days[0]!.id);
    expect(headlineFor("Lower A")).toBe("lower");
    expect(headlineFor("Full Body")).toBe("full");
    expect(headlineFor("Upper")).toBe("upper");
    expect(
      localizePlanName("Upper Lower Full Body Push Pull Legs", {
        upper: "Oben",
        lower: "Unten",
        full: "Ganz",
        push: "Druck",
        pull: "Zug",
        legs: "Beine",
      }),
    ).toBe("Oben Unten Ganz Druck Zug Beine");
    expect(activeFromFocus("nope", ["dumbbell"], "main-gym")).toBeNull();
    const quick = activeFromFocus("chest", ["dumbbell", "bench", "chest_press_machine"], "main-gym");
    expect(quick?.slots[0]?.exerciseId).toBe("machine_chest_press");
    expect(
      chooseSession({
        focus: null,
        dayId: null,
        weekday: program.days[0]!.dayOfWeek,
        active,
        days: program.days,
        programId: program.id,
        equipment: [],
        gymId: "main-gym",
      }),
    ).toBe(active);
    const day = program.days[0]!;
    const stale = activeFromDay({ ...day, exercises: day.exercises.slice(0, -1) }, "main-gym", program.id);
    const opened = chooseSession({
      focus: null,
      dayId: null,
      weekday: day.dayOfWeek,
      active: stale,
      days: program.days,
      programId: program.id,
      equipment: [],
      gymId: "main-gym",
    });
    expect(opened?.slots.map((slot) => slot.exerciseId)).toEqual(day.exercises.map((slot) => slot.exerciseId));
    const partial = {
      ...stale,
      restStartedAt: 5,
      session: {
        ...stale.session,
        exercises: stale.session.exercises.map((item, index) =>
          index === 0 ? { ...item, sets: [{ setNumber: 1, weightKg: 10, reps: 8, completedAt: new Date() }] } : item,
        ),
      },
    };
    const keptOpen = chooseSession({
      focus: null,
      dayId: null,
      active: partial,
      days: program.days,
      programId: program.id,
      equipment: [],
      gymId: "main-gym",
    });
    expect(keptOpen?.slots).toHaveLength(day.exercises.length);
    expect(keptOpen?.session.exercises[0]?.sets).toHaveLength(1);
    expect(keptOpen?.session.startedAt).toBe(partial.session.startedAt);
    expect(keptOpen?.exerciseIndex).toBe(0);
    expect(keptOpen?.restStartedAt).toBe(5);
    const moved = chooseSession({
      focus: null,
      dayId: day.id,
      active: { ...partial, exerciseIndex: 9 },
      days: [{ ...day, exercises: day.exercises.slice(-1) }],
      programId: program.id,
      equipment: [],
      gymId: "main-gym",
    });
    expect(moved?.exerciseIndex).toBe(0);
    expect(moved?.slots).toHaveLength(1);
    const cleared = chooseSession({
      focus: null,
      dayId: day.id,
      active: partial,
      days: [{ ...day, exercises: [] }],
      programId: program.id,
      equipment: [],
      gymId: "main-gym",
    });
    expect(cleared?.slots).toEqual([]);
    expect(cleared?.exerciseIndex).toBe(0);
    const orphan = { ...active, session: { ...active.session, workoutDayId: "gone" } };
    expect(
      chooseSession({
        focus: null,
        dayId: "gone",
        active: orphan,
        days: program.days,
        programId: program.id,
        equipment: [],
        gymId: "main-gym",
      }),
    ).toBe(orphan);
    expect(
      chooseSession({ focus: null, dayId: null, active: orphan, days: [], programId: program.id, equipment: [], gymId: "main-gym" }),
    ).toBe(orphan);
    expect(
      chooseSession({ focus: null, dayId: null, active: undefined, days: [], programId: program.id, equipment: [], gymId: "main-gym" }),
    ).toBeNull();
    expect(
      chooseSession({
        focus: "recovery",
        dayId: null,
        active,
        days: [],
        programId: program.id,
        equipment: ["treadmill"],
        gymId: "main-gym",
      })?.focusId,
    ).toBe("recovery");
    expect(programFits(program, [])).toBe(false);
    const press = EXERCISES.find((exercise) => exercise.id === "machine_chest_press");
    const echoed = EXERCISES.find((exercise) => exercise.equipment.includes("dumbbell") && exercise.primaryMuscles.includes(press!.primaryMuscles[0]!));
    if (press && echoed) {
      const repeated = {
        ...program.days[0]!,
        targetMuscles: press.primaryMuscles,
        exercises: [press, echoed].map((exercise) => ({
          exerciseId: exercise.id,
          sets: 4,
          repRange: exercise.repRanges.hypertrophy,
          restSeconds: 90,
          warmUpSets: 1,
          order: 0,
        })),
      };
      expect(programFits({ ...program, days: [repeated] }, [...press.equipment, ...echoed.equipment])).toBe(false);
    }
    const push = EXERCISES.find((exercise) => exercise.id === "pike_pushup");
    if (push) {
      const shoulders = {
        ...program.days[0]!,
        targetMuscles: push.primaryMuscles,
        exercises: [
          {
            exerciseId: push.id,
            sets: 4,
            repRange: push.repRanges.hypertrophy,
            restSeconds: 90,
            warmUpSets: 1,
            order: 1,
          },
        ],
      };
      expect(programFits({ ...program, days: [shoulders] }, [...push.equipment, "bodyweight"])).toBe(false);
    }
    expect(
      chooseSession({
        focus: null,
        dayId: program.days[0]!.id,
        active: undefined,
        days: program.days,
        programId: program.id,
        equipment: [],
        gymId: "main-gym",
      })?.programLabel,
    ).toBe(program.days[0]!.name);
    expect(
      chooseSession({
        focus: "chest",
        dayId: null,
        active: quick ?? undefined,
        days: [],
        programId: program.id,
        equipment: ["dumbbell", "bench", "chest_press_machine"],
        gymId: "main-gym",
      }),
    ).toBe(quick);
    expect(
      chooseSession({
        focus: "legs",
        dayId: null,
        active,
        days: program.days,
        programId: program.id,
        equipment: ["dumbbell", "bench", "chest_press_machine", "bodyweight"],
        gymId: "main-gym",
      }),
    ).toBeNull();
    const legs = chooseSession({
      focus: "legs",
      dayId: null,
      active,
      days: program.days,
      programId: program.id,
      equipment: ["dumbbell", "leg_press", "leg_curl"],
      gymId: "main-gym",
    });
    expect(legs?.slots.map((slot) => slot.exerciseId)).toEqual(["leg_press", "leg_curl"]);

    await saveActive(active);
    expect((await loadActive())?.id).toBe("current");
    const finished = { ...active.session, completedAt: new Date() };
    await saveCompleted(finished);
    await saveCompleted({ ...finished, id: "still-open", completedAt: undefined });
    await saveSession(finished);
    expect((await loadHistory()).some((session) => session.id === finished.id)).toBe(true);
    expect((await loadHistorySince(new Date(Date.now() - 60_000))).some((session) => session.id === finished.id)).toBe(true);
    await saveCompleted({ ...finished, id: "years-ago", completedAt: new Date(2018, 0, 1) });
    expect((await loadHistorySince(new Date(Date.now() - 86_400_000))).some((session) => session.id === "years-ago")).toBe(false);
    expect(await getLastSessionForDay(program.id, program.days[0]!.id)).toBeTruthy();
    await getPersonalBest(EXERCISES[0]!.id);
    await clearActive();
    expect(await loadActive()).toBeUndefined();
  });

  it("stores a custom lift and refuses an impossible finished set", async () => {
    await resetApplication();
    const now = new Date();
    const profile = {
      id: "local-user",
      name: "Alex",
      goal: "muscle_gain" as const,
      experience: "beginner" as const,
      daysPerWeek: 3,
      sessionDurationMinutes: 45,
      trainingPreference: "machines" as const,
      bodyFocus: "balanced" as const,
      excludedExercises: [],
      limitations: [],
      createdAt: now,
      updatedAt: now,
    };
    const ready = {
      id: "custom-row",
      name: "My row",
      source: "custom" as const,
      movementPattern: "horizontal_pull" as const,
      primaryMuscles: ["lats" as const],
      equipment: ["dumbbell" as const],
      trackingType: "weight_reps" as const,
      allowInPlans: true,
      createdAt: now,
    };
    await saveCustomExercise(ready);
    await saveCustomExercise({ ...ready, id: "name-only", movementPattern: null, primaryMuscles: [], equipment: [], allowInPlans: false });
    await saveCustomExercise({ ...ready, id: "no-pattern", movementPattern: null, allowInPlans: true });
    await saveCustomExercise({ ...ready, id: "no-muscle", primaryMuscles: [], allowInPlans: true });
    await saveCustomExercise({ ...ready, id: "no-gear", equipment: [], allowInPlans: true });
    expect(customReady({ ...ready, allowInPlans: false })).toBe(false);
    expect(customReady({ ...ready, movementPattern: null })).toBe(false);
    expect(customReady({ ...ready, primaryMuscles: [] })).toBe(false);
    expect(customReady({ ...ready, equipment: [] })).toBe(false);
    expect(customReady(ready)).toBe(true);
    expect(await allowedCustomIds()).toEqual(["custom-row"]);
    const built = await rebuildProgram(profile, ["dumbbell", "bodyweight"], "missing-gym");
    expect(built.generationSnapshot?.allowedCustomExerciseIds).toContain("custom-row");
    const gym = await loadGym();
    const stamp = new Date();
    await saveGym({ id: "other-gym", name: "Hotel", availableEquipment: ["bodyweight"], machineSetups: [], isDefault: false, createdAt: stamp, updatedAt: stamp });
    await saveGym({ ...gym!, isDefault: true, updatedAt: stamp });
    await saveGym({ ...gym!, isDefault: false });
    expect(programFits(built, ["dumbbell", "bodyweight"], "muscle_gain", [], "advanced")).toBe(false);
    expect(programFits(built, ["dumbbell", "bodyweight"], "muscle_gain", [], "beginner", ["other"])).toBe(false);
    expect(programFits({ ...built, generationSnapshot: undefined }, ["dumbbell", "bodyweight"])).toBe(false);
    expect(programFits({ ...built, generationSnapshot: { ...built.generationSnapshot!, catalogVersion: 0 } }, ["dumbbell", "bodyweight"])).toBe(false);
    const slot = built.days[0]!.exercises[0]!;
    const gear = ["dumbbell", "bodyweight"] as EquipmentId[];
    const customs = built.generationSnapshot?.allowedCustomExerciseIds ?? [];
    const withDays = (days: typeof built.days) => programFits({ ...built, days }, gear, "muscle_gain", [], "beginner", customs);
    expect(withDays([{ ...built.days[0]!, exercises: [{ ...slot, exerciseId: "missing" }] }])).toBe(false);
    expect(withDays([{ ...built.days[0]!, exercises: [{ ...slot, sets: 1 }] }])).toBe(false);
    const press = EXERCISES.find((exercise) => exercise.id === "machine_chest_press");
    const echoed = EXERCISES.find((exercise) => exercise.equipment.includes("dumbbell") && exercise.primaryMuscles.includes(press!.primaryMuscles[0]!));
    if (press && echoed) {
      expect(
        withDays([
          {
            ...built.days[0]!,
            targetMuscles: press.primaryMuscles,
            exercises: [press, echoed].map((exercise) => ({ ...slot, exerciseId: exercise.id })),
          },
        ]),
      ).toBe(false);
    }
    expect(
      programFits(
        { ...built, days: [{ ...built.days[0]!, exercises: [{ ...slot, exerciseId: "custom-row" }] }] },
        ["dumbbell", "bodyweight"],
        "muscle_gain",
        [],
        "beginner",
        ["custom-row"],
      ),
    ).toBe(false);
    const session: WorkoutSession = {
      id: "done",
      programId: "active-program",
      workoutDayId: "day",
      gymProfileId: "main-gym",
      startedAt: now,
      completedAt: now,
      exercises: [{ exerciseId: "dumbbell_curl", performedExerciseId: "dumbbell_curl", wasSwapped: false, sets: [{ setNumber: 1, weightKg: 10, reps: 8, completedAt: now }] }],
    };
    await saveCompleted(session);
    await expect(saveCompleted({ ...session, id: "heavy", exercises: [{ ...session.exercises[0]!, sets: [{ setNumber: 1, weightKg: 600, reps: 8, completedAt: now }] }] })).rejects.toThrow("outside GymFlow limits");
    await expect(
      saveCompleted({
        ...session,
        id: "unknown",
        exercises: [{ ...session.exercises[0]!, performedExerciseId: "not-real", sets: [{ setNumber: 1, weightKg: 10, reps: 8, completedAt: now }] }],
      }),
    ).rejects.toThrow("outside GymFlow limits");
    await expect(
      saveCompleted({
        ...session,
        id: "draft-custom",
        exercises: [{ ...session.exercises[0]!, performedExerciseId: "name-only", sets: [{ setNumber: 1, weightKg: 10, reps: 8, completedAt: now }] }],
      }),
    ).rejects.toThrow("outside GymFlow limits");
  });

  it("keeps 4 working sets and restores the goal's rep range", async () => {
    const stored = await loadProgram();
    expect(stored?.days.some((day) => day.exercises.length > 1)).toBe(true);
    const day = stored!.days.find((item) => item.exercises.length > 1)!;
    const goal = stored!.goal ?? "muscle_gain";
    const old = {
      ...stored!,
      days: [{
        ...day,
        exercises: day.exercises.map((slot, index) =>
          index === 0 ? slot : { ...slot, sets: 3, repRange: { min: 8, max: 12 } },
        ),
      }],
    };
    const rewritten = withDefaultPrescription(old);
    const second = getExercise(day.exercises[1]!.exerciseId)!;
    expect(rewritten.days[0]?.exercises[0]).toBe(old.days[0]?.exercises[0]);
    expect(rewritten.days[0]?.exercises[1]?.sets).toBe(4);
    expect(rewritten.days[0]?.exercises[1]?.repRange).toEqual(repRangeFor(goal, second));
    expect(withDefaultPrescription({ ...stored!, days: [] })).toBeTruthy();
    await db.programs.put(old);
    const loaded = await loadProgram();
    expect(loaded?.days[0]?.exercises[1]?.sets).toBe(4);
    expect(loaded?.days[0]?.exercises[1]?.repRange).toEqual(repRangeFor(goal, second));
    expect(withDefaultPrescription(loaded!)).toBe(loaded);

    const active = activeFromDay(loaded!.days[0]!, "main-gym", loaded!.id);
    const stale = {
      ...active,
      draftReps: 8,
      exerciseIndex: 40,
      slots: active.slots.map((slot) => ({ ...slot, sets: 3, repRange: { min: 8, max: 12 } })),
    };
    const aligned = alignOpenWorkout(stale, goal);
    const last = getExercise(active.slots.at(-1)!.exerciseId)!;
    expect(aligned.draftReps).toBe(repRangeFor(goal, last).min);
    expect(alignOpenWorkout({ ...stale, session: { ...stale.session, exercises: [] } }, goal).slots[0]?.sets).toBe(4);
    expect(aligned.slots.every((slot) => slot.sets === 4 && slot.repRange.min > 0)).toBe(true);
    expect(alignOpenWorkout({ ...stale, draftReps: 10 }, goal).draftReps).toBe(10);
    expect(alignOpenWorkout({ ...stale, draftReps: Number.NaN }, goal).draftReps).toBe(4);
    expect(usableReps(undefined)).toBe(4);
    expect(usableReps(0)).toBe(4);
    expect(usableReps(101)).toBe(4);
    expect(usableReps(10)).toBe(10);
    const curl = {
      ...stale,
      exerciseIndex: 0,
      draftWeightKg: 6,
      slots: [{ ...stale.slots[0]!, exerciseId: "preacher_curl" }],
      session: {
        ...stale.session,
        exercises: [{ exerciseId: "preacher_curl", performedExerciseId: "preacher_curl", wasSwapped: false, sets: [] }],
      },
    };
    expect(alignOpenWorkout(curl, goal).draftWeightKg).toBe(6);
    expect(alignOpenWorkout({
      ...curl,
      session: {
        ...curl.session,
        exercises: [{ ...curl.session.exercises[0]!, sets: [{ setNumber: 1, weightKg: 5, reps: 8, completedAt: new Date() }] }],
      },
    }).draftWeightKg).toBe(6);
    const done = Array.from({ length: 5 }, (_, index) => ({
      setNumber: index + 1,
      weightKg: 6,
      reps: 8,
      completedAt: new Date(),
    }));
    const logged = alignOpenWorkout({
      ...stale,
      exerciseIndex: 0,
      session: {
        ...stale.session,
        exercises: stale.session.exercises.map((item, index) => (index === 0 ? { ...item, sets: done } : item)),
      },
    }, goal);
    expect(logged.slots[0]?.sets).toBe(5);
    expect(logged.draftReps).toBe(8);
    const typed = { ...aligned, draftReps: 7 };
    expect(alignOpenWorkout(typed, goal)).toBe(typed);
    const mixed = {
      ...aligned,
      slots: aligned.slots.map((slot, index) => (index === 0 ? slot : { ...slot, sets: 3, repRange: { min: 8, max: 12 } })),
    };
    const fixed = alignOpenWorkout(mixed, goal);
    expect(fixed.slots[0]).toBe(mixed.slots[0]);
    expect(fixed.slots[1]?.repRange).toEqual(repRangeFor(goal, getExercise(mixed.slots[1]!.exerciseId)!));
    const empty = { ...active, slots: [], draftReps: 9, session: { ...active.session, exercises: [] } };
    expect(alignOpenWorkout(empty, goal)).toBe(empty);

    await db.activeWorkout.put(stale);
    const opened = await loadActive();
    expect(opened?.draftReps).toBe(repRangeFor(goal, last).min);
    expect(opened?.slots[0]?.sets).toBe(4);
    const unknownPlan = withDefaultPrescription({
      ...stored!,
      goal: undefined,
      days: [{ ...day, exercises: [{ ...day.exercises[0]!, exerciseId: "missing", sets: 3, repRange: { min: 8, max: 12 } }] }],
    });
    expect(unknownPlan.days[0]?.exercises[0]?.sets).toBe(4);
    expect(unknownPlan.days[0]?.exercises[0]?.repRange).toEqual({ min: 8, max: 12 });
    const missingSlot = alignOpenWorkout({
      ...active,
      slots: [{ ...active.slots[0]!, exerciseId: "missing", sets: 3, repRange: { min: 8, max: 12 } }],
      session: { ...active.session, exercises: [] },
    });
    expect(missingSlot.slots[0]?.repRange).toEqual({ min: 8, max: 12 });
    await db.programs.delete("active-program");
    await db.activeWorkout.put({ ...stale, exerciseIndex: 0, draftReps: 8 });
    expect((await loadActive())?.slots[0]?.sets).toBe(4);
    expect(await loadActive()).toBeTruthy();
  });

  it("resets only this app", async () => {
    const store = new Map<string, string>([["other-app", "keep"]]);
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      value: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => store.set(key, value),
        removeItem: (key: string) => store.delete(key),
        clear: () => store.clear(),
        key: (index: number) => [...store.keys()][index] ?? null,
        get length() {
          return store.size;
        },
      },
    });
    const today = new Date(2026, 8, 27, 8);
    expect(adviceDay(new Date(2026, 0, 9))).toBe("2026-01-09");
    expect(await loadCoachDismissed()).toBe(false);
    expect(await dismissCoach()).toBe(true);
    expect(await dismissAdviceId("recovery", today)).toEqual(["recovery"]);
    expect(await dismissAdviceId("recovery", today)).toEqual(["recovery"]);
    expect(await loadDismissedAdvice(today)).toEqual(["recovery"]);
    expect(await loadDismissedAdvice(new Date(2026, 8, 28))).toEqual([]);
    expect(await dismissAdviceId("cooldown", new Date(2026, 8, 28))).toEqual(["cooldown"]);
    const started = await adviceTimerStart("recovery", 50);
    expect(await adviceTimerStart("recovery", 80)).toBe(started);
    await resetApplication();
    expect(localStorage.getItem("other-app")).toBe("keep");
    expect(localStorage.getItem("gymflow-analytics")).toBeNull();
    expect(await loadProfile()).toBeUndefined();
    expect(await loadProgram()).toBeUndefined();
    expect(await loadActive()).toBeUndefined();
    expect(await loadCoachDismissed()).toBe(false);
    expect(await loadDismissedAdvice(today)).toEqual([]);
  });
});

describe("stored text limits", () => {
  it("keeps seat notes short and one setup per exercise", async () => {
    const now = new Date();
    const long = "x".repeat(STORED_NOTE_LIMIT + 25);
    const profile = await saveProfile({
      id: "other",
      name: `  ${long}`,
      goal: "muscle_gain",
      experience: "beginner",
      daysPerWeek: 3,
      sessionDurationMinutes: 45,
      trainingPreference: "machines",
      bodyFocus: "balanced",
      excludedExercises: [],
      limitations: [],
      createdAt: now,
      updatedAt: now,
    });
    expect(profile.name).toHaveLength(STORED_NOTE_LIMIT);
    expect((await loadProfile())?.name).toBe(profile.name);
    await saveCustomExercise({
      id: "custom-long",
      name: `  ${long}`,
      source: "custom",
      movementPattern: null,
      primaryMuscles: [],
      equipment: [],
      trackingType: "weight_reps",
      allowInPlans: false,
      createdAt: now,
    });
    expect((await db.customExercises.get("custom-long"))?.name).toHaveLength(STORED_NOTE_LIMIT);
    const stamp = now;
    const setups = [
      { exerciseId: "preacher_curl", seatPosition: long, savedAt: stamp },
      { exerciseId: "blank", seatPosition: "   ", notes: "  ", savedAt: stamp },
      ...Array.from({ length: MACHINE_SETUP_CAP }, (_, index) => ({
        exerciseId: `lift-${index}`,
        seatPosition: long,
        savedAt: stamp,
      })),
      { exerciseId: "pin", seatPosition: "   ", backPadPosition: "pin 3", savedAt: stamp },
      { exerciseId: "preacher_curl", seatPosition: "hole 4", savedAt: stamp },
    ];
    await saveGym({
      id: "notes-gym",
      name: `  ${long}`,
      availableEquipment: ["chest_press_machine"],
      machineSetups: setups,
      isDefault: true,
      createdAt: stamp,
      updatedAt: stamp,
    });
    const gym = await loadGym();
    expect(gym?.name).toHaveLength(STORED_NOTE_LIMIT);
    expect(gym?.machineSetups).toHaveLength(MACHINE_SETUP_CAP);
    expect(gym?.machineSetups.find((item) => item.exerciseId === "preacher_curl")?.seatPosition).toBe("hole 4");
    expect(gym?.machineSetups.find((item) => item.exerciseId === "pin")?.seatPosition).toBeUndefined();
    expect(gym?.machineSetups.find((item) => item.exerciseId === "pin")?.backPadPosition).toBe("pin 3");
    expect(gym?.machineSetups.every((item) => (item.seatPosition?.length ?? 0) <= STORED_NOTE_LIMIT)).toBe(true);
    expect(gym?.machineSetups.some((item) => item.exerciseId === "blank" || item.exerciseId === "lift-0" || item.exerciseId === "lift-1")).toBe(false);
  });
});

function finishedWorkout(
  active: { session: WorkoutSession },
  exerciseId: string,
  when: string,
  sets: { weightKg: number; reps: number }[],
): WorkoutSession {
  const at = new Date(when);
  return {
    ...active.session,
    id: when,
    startedAt: at,
    completedAt: at,
    exercises: [
      {
        exerciseId,
        performedExerciseId: exerciseId,
        wasSwapped: false,
        sets: sets.map((set, index) => ({ setNumber: index + 1, weightKg: set.weightKg, reps: set.reps, completedAt: at })),
      },
    ],
  };
}
