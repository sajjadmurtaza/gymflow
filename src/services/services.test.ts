import "fake-indexeddb/auto";
import { describe, expect, it } from "vitest";
import { EXERCISES } from "@/data/exercises/catalog";
import { getActiveProgram, getDefaultGymProfile, getLastSessionForDay, getPersonalBest, saveSession } from "@/db";
import { activeFromDay, activeFromFocus, chooseSession, headlineFor, localizePlanName } from "@/services/session-plan";
import { daysAgo, summarizeSessions } from "@/services/stats";
import { elapsedSeconds, formatClock, remainingMinutes, restRemaining, starterWeightKg, weightStep } from "@/services/timing";
import {
  clearActive,
  loadActive,
  loadHistory,
  loadProfile,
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
    expect(formatClock(61)).toBe("01:01");
    expect(weightStep("dumbbell_curl")).toBe(2);
    expect(weightStep("machine_chest_press")).toBe(5);
    expect(weightStep("barbell_squat")).toBe(2.5);
    expect(starterWeightKg("dumbbell_curl")).toBe(6);
    expect(starterWeightKg("barbell_squat")).toBe(20);
    expect(starterWeightKg("pushup")).toBe(0);
    expect(starterWeightKg("lat_pulldown")).toBe(15);
    const minutes = remainingMinutes(
      [{ exerciseId: "a", sets: 2, repRange: { min: 8, max: 12 }, restSeconds: 60 }],
      0,
      1,
      30,
    );
    expect(minutes).toBeGreaterThan(0);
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
    expect(stats.last?.id).toBe("done");
    expect(daysAgo(done.completedAt!, new Date("2026-09-26T12:00:00Z"))).toBe(6);
    expect(daysAgo("2020-01-01", new Date("2026-09-26"))).toBeGreaterThan(1000);
    expect(summarizeSessions([])).toMatchObject({ total: 0, last: null });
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
    expect(await getActiveProgram()).toBeTruthy();
    expect(await getDefaultGymProfile()).toBeTruthy();

    const active = activeFromDay(program.days[0]!, "main-gym", program.id);
    expect(headlineFor("Lower A")).toBe("lower");
    expect(headlineFor("Full Body")).toBe("full");
    expect(headlineFor("Upper")).toBe("upper");
    expect(localizePlanName("Upper 2", { upper: "Oben", lower: "Unten", full: "Ganz", push: "Druck", pull: "Zug", legs: "Beine" })).toContain("Oben");
    expect(activeFromFocus("nope", ["dumbbell"], "main-gym")).toBeNull();
    const quick = activeFromFocus("chest", ["dumbbell", "bench", "chest_press_machine"], "main-gym");
    expect(quick?.slots.length).toBeGreaterThan(0);
    const legs = chooseSession({
      focus: "legs",
      dayId: null,
      active,
      days: program.days,
      programId: program.id,
      equipment: ["dumbbell", "bench", "chest_press_machine", "bodyweight"],
      gymId: "main-gym",
    });
    expect(legs?.focusId).toBe("legs");
    expect(legs?.slots[0]?.exerciseId).not.toBe(quick?.slots[0]?.exerciseId);

    await saveActive(active);
    expect((await loadActive())?.id).toBe("current");
    const finished = { ...active.session, completedAt: new Date() };
    await saveCompleted(finished);
    await saveSession(finished);
    expect((await loadHistory()).some((session) => session.id === finished.id)).toBe(true);
    expect(await getLastSessionForDay(program.id, program.days[0]!.id)).toBeTruthy();
    await getPersonalBest(EXERCISES[0]!.id);
    await clearActive();
    expect(await loadActive()).toBeUndefined();
  });

  it("resets only this app", async () => {
    localStorage.setItem("gymflow-analytics", "[]");
    localStorage.setItem("other-app", "keep");
    await resetApplication();
    expect(localStorage.getItem("gymflow-analytics")).toBeNull();
    expect(localStorage.getItem("other-app")).toBe("keep");
    expect(await loadProfile()).toBeUndefined();
  });
});
