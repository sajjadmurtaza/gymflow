import { describe, expect, it } from "vitest";
import {
  completedToday,
  exercisePoint,
  plannedWeek,
  recommendToday,
  seenExercises,
  type AdviceInput,
} from "@/services/recommendations";

const base: AdviceInput = {
  muscles: [],
  exerciseIds: [],
  experience: "beginner",
  knownExerciseIds: [],
  completedToday: false,
  workoutInProgress: false,
  hasWorkoutToday: false,
  weekDone: 1,
  weekPlanned: 4,
  dismissed: [],
  sets: 4,
  reps: "8–12",
};

describe("daily recommendations", () => {
  it("keeps at most two contextual cards", () => {
    expect(recommendToday({ ...base, workoutInProgress: true, hasWorkoutToday: true })).toEqual([]);
    expect(
      recommendToday({
        ...base,
        completedToday: true,
        hasWorkoutToday: true,
        muscles: ["chest"],
      }).map((card) => card.id),
    ).toEqual(["cooldown", "week"]);
    expect(recommendToday({ ...base, completedToday: true, weekPlanned: 0 }).map((card) => card.id)).toEqual(["cooldown"]);
    expect(
      recommendToday({ ...base, completedToday: true, dismissed: ["cooldown"] }).map((card) => card.id),
    ).toEqual(["week"]);

    const upper = recommendToday({
      ...base,
      hasWorkoutToday: true,
      muscles: ["chest", "quads"],
      exerciseIds: ["machine_chest_press"],
    });
    expect(upper.map((card) => card.id)).toEqual(["warmup-upper", "first"]);

    expect(
      recommendToday({
        ...base,
        hasWorkoutToday: true,
        experience: "intermediate",
        muscles: ["biceps"],
        exerciseIds: ["curl"],
      }).map((card) => card.id),
    ).toEqual(["week"]);

    const lower = recommendToday({
      ...base,
      hasWorkoutToday: true,
      muscles: ["quads"],
      exerciseIds: ["leg_press"],
      knownExerciseIds: ["leg_press"],
    });
    expect(lower.map((card) => card.id)).toEqual(["warmup-lower", "sets"]);

    expect(
      recommendToday({
        ...base,
        hasWorkoutToday: true,
        experience: "intermediate",
        muscles: ["chest"],
        exerciseIds: ["machine_chest_press"],
      }).map((card) => card.id),
    ).toEqual(["warmup-upper", "week"]);

    expect(recommendToday(base).map((card) => card.id)).toEqual(["recovery", "week"]);
    expect(recommendToday({ ...base, dismissed: ["recovery", "week"] })).toEqual([]);
    expect(recommendToday({ ...base, weekPlanned: 0, dismissed: ["recovery"] })).toEqual([]);
  });

  it("reads this week's plan and today's completion from local history", () => {
    const now = new Date(2026, 8, 27, 12);
    expect(exercisePoint(2, 8, false)).toBe(25);
    expect(exercisePoint(2, 8, true)).toBe(100);
    expect(exercisePoint(3, 0, false)).toBe(0);
    expect(exercisePoint(Number.NaN, 8, false)).toBe(0);
    expect(completedToday([{ completedAt: new Date(2026, 8, 26) }], now)).toBe(false);
    expect(completedToday([{ completedAt: "2026-09-27T01:00:00" }], now)).toBe(true);
    expect(completedToday([{}], now)).toBe(false);
    expect(seenExercises([{ completedAt: now, exercises: [{ exerciseId: "a", performedExerciseId: "b" }, { exerciseId: "a" }] }])).toEqual([
      "b",
      "a",
    ]);
    expect(seenExercises([{ exercises: [{ exerciseId: "skip" }] }])).toEqual([]);

    const marks = plannedWeek(
      [
        { id: "later", dayOfWeek: 4 },
        { id: "open" },
        { id: "done", dayOfWeek: 0 },
      ],
      [
        { workoutDayId: "done", completedAt: new Date(2026, 8, 21) },
        { workoutDayId: "old", completedAt: "2026-09-01" },
        { workoutDayId: "later", completedAt: undefined },
      ],
      now,
    );
    expect(marks).toEqual([
      { dayOfWeek: 0, done: true },
      { dayOfWeek: 4, done: false },
    ]);
    expect(plannedWeek([{ id: "sat", dayOfWeek: 5 }], [{ workoutDayId: "other", completedAt: new Date(2026, 8, 26) }], now)).toEqual([
      { dayOfWeek: 5, done: true },
    ]);
    expect(plannedWeek([{ id: "sun", dayOfWeek: 6 }], [{ workoutDayId: "other", completedAt: new Date(2026, 8, 27) }], now)).toEqual([
      { dayOfWeek: 6, done: true },
    ]);
    expect(plannedWeek([{ id: "wed", dayOfWeek: 2 }], [], new Date(2026, 8, 23))).toEqual([
      { dayOfWeek: 2, done: false },
    ]);
  });

});
