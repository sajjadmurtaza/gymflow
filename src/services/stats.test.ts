import { describe, expect, it } from "vitest";
import { sessionTonnage, weekStreak } from "@/services/stats";
import type { WorkoutSession } from "@/types";

function session(completedAt: string): WorkoutSession {
  return {
    id: completedAt,
    programId: "p",
    workoutDayId: "d",
    gymProfileId: "g",
    startedAt: new Date(completedAt),
    completedAt: new Date(completedAt),
    exercises: [],
  };
}

describe("week streak", () => {
  it("counts consecutive weeks that have a finished session", () => {
    const now = new Date(2026, 9, 4);
    expect(weekStreak([], now)).toBe(0);
    expect(weekStreak([session("2026-10-04T10:00:00")], now)).toBe(1);
    expect(weekStreak([session("2026-10-04T10:00:00"), session("2026-09-21T10:00:00"), session("2026-09-07T10:00:00")], now)).toBe(2);
    expect(
      sessionTonnage({
        ...session("2026-10-04T10:00:00"),
        exercises: [
          {
            exerciseId: "squat",
            performedExerciseId: "squat",
            wasSwapped: false,
            sets: [
              { setNumber: 1, weightKg: 100, reps: 5, completedAt: new Date() },
              { setNumber: 2, weightKg: 0, reps: 10, completedAt: new Date() },
            ],
          },
        ],
      }),
    ).toBe(500);
  });
});
