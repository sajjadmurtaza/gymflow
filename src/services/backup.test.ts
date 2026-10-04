import { describe, expect, it } from "vitest";
import { parseBackup, sessionsToCsv } from "@/services/backup";

describe("training backup", () => {
  it("accepts only version 1 files with sessions and weigh-ins", () => {
    expect(parseBackup("{")).toBeNull();
    expect(parseBackup(JSON.stringify({ v: 2, sessions: [], weighIns: [] }))).toBeNull();
    expect(parseBackup(JSON.stringify({ v: 1, at: "2026-10-04", sessions: [], weighIns: [] }))).toMatchObject({ v: 1 });
    expect(
      sessionsToCsv([
        {
          id: "s",
          programId: "p",
          workoutDayId: "d",
          gymProfileId: "g",
          startedAt: new Date("2026-10-04T10:00:00Z"),
          completedAt: new Date("2026-10-04T11:00:00Z"),
          exercises: [
            {
              exerciseId: "squat",
              performedExerciseId: "squat",
              wasSwapped: false,
              sets: [{ setNumber: 1, weightKg: 100, reps: 5, completedAt: new Date("2026-10-04T10:20:00Z") }],
            },
          ],
        },
      ]),
    ).toBe("date,exercise,set,weight_kg,reps\n2026-10-04,squat,1,100,5");
  });
});
