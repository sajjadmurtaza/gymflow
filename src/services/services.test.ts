import "fake-indexeddb/auto";
import { describe, expect, it } from "vitest";
import { EXERCISES } from "@/data/exercises/catalog";
import { getActiveProgram, getDefaultGymProfile, getLastSessionForDay, getPersonalBest, saveSession } from "@/db";
import {
  activeFromDay,
  activeFromFocus,
  activeFromRecovery,
  chooseSession,
  headlineFor,
  localizePlanName,
  machinesForFocus,
  previousLoad,
  programFits,
  readWorkoutSlug,
  recoveryExercises,
  seedOpenLoad,
  workoutPathForDay,
  workoutPathForFocus,
} from "@/services/session-plan";
import { daysAgo, summarizeSessions, trainedMinutes, weekTraining } from "@/services/stats";
import { elapsedMs, elapsedSeconds, formatClock, heldElapsedMs, remainingMinutes, remainingMs, restRemaining, starterWeightKg, weightStep } from "@/services/timing";
import {
  adviceDay,
  adviceTimerStart,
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
  resetApplication,
  saveActive,
  saveCompleted,
  saveProfile,
} from "@/services/storage";
import type { WorkoutSession } from "@/types";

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
    expect(weightStep("dumbbell_curl")).toBe(2);
    expect(weightStep("kettlebell_swing")).toBe(2);
    expect(weightStep("machine_chest_press")).toBe(5);
    expect(weightStep("lat_pulldown")).toBe(5);
    expect(weightStep("leg_press")).toBe(5);
    expect(weightStep("hack_squat")).toBe(5);
    expect(weightStep("pec_deck")).toBe(5);
    expect(weightStep("cable_row")).toBe(5);
    expect(weightStep("overhead_press")).toBe(5);
    expect(weightStep("barbell_squat")).toBe(2.5);
    expect(starterWeightKg("dumbbell_curl")).toBe(6);
    expect(starterWeightKg("preacher_curl")).toBe(6);
    expect(starterWeightKg("barbell_squat")).toBe(20);
    expect(starterWeightKg("deadlift")).toBe(20);
    expect(starterWeightKg("pushup")).toBe(0);
    expect(starterWeightKg("pull_up")).toBe(0);
    expect(starterWeightKg("dips")).toBe(0);
    expect(starterWeightKg("treadmill_walk")).toBe(0);
    expect(starterWeightKg("bike_cycle")).toBe(0);
    expect(starterWeightKg("back_extension_raise")).toBe(0);
    expect(starterWeightKg("lat_pulldown")).toBe(15);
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
    expect(await loadCoachDismissed()).toBe(false);
    expect(await loadDismissedAdvice(today)).toEqual([]);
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
