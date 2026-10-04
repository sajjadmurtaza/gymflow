import { describe, expect, it } from "vitest";
import type { WorkoutSession } from "@/types";
import { loggedExercises, monthCells, mostImproved, muscleBars, muscleView, recentTracks, tracksLoad, yearHeat, exerciseBests } from "@/services/progress-view";

function session(partial: Partial<WorkoutSession> & Pick<WorkoutSession, "id">): WorkoutSession {
  return {
    programId: "active-program",
    workoutDayId: "day",
    gymProfileId: "main-gym",
    startedAt: new Date("2026-09-26T10:00:00"),
    exercises: [],
    ...partial,
  };
}

describe("visual progress", () => {
  it("derives exercise change only when the weight actually rose", () => {
    expect(tracksLoad("muscle_gain")).toBe(true);
    expect(tracksLoad("strength")).toBe(true);
    expect(tracksLoad("general_fitness")).toBe(true);
    expect(tracksLoad("fat_loss")).toBe(false);
    expect(tracksLoad("endurance")).toBe(false);
    const history = [
      session({
        id: "open",
        exercises: [{ exerciseId: "leg_press", performedExerciseId: "leg_press", wasSwapped: false, sets: [{ weightKg: 100, reps: 8, completedAt: new Date(), setNumber: 1 }] }],
      }),
      session({
        id: "one",
        completedAt: new Date("2026-09-01T10:00:00"),
        exercises: [
          { exerciseId: "empty", performedExerciseId: "empty", wasSwapped: false, sets: [{ weightKg: 10, reps: 0, completedAt: new Date(), setNumber: 1 }] },
          { exerciseId: "leg_press", performedExerciseId: "", wasSwapped: false, sets: [{ weightKg: 50, reps: 8, completedAt: new Date(), setNumber: 1 }, { weightKg: 40, reps: 0, completedAt: new Date(), setNumber: 1 }] },
        ],
      }),
      session({
        id: "two",
        completedAt: new Date("2026-09-20T10:00:00"),
        exercises: [{ exerciseId: "leg_press", performedExerciseId: "leg_press", wasSwapped: false, sets: [{ weightKg: 70, reps: 10, completedAt: new Date(), setNumber: 1 }] }],
      }),
      session({
        id: "flat",
        completedAt: new Date("2026-09-21T10:00:00"),
        exercises: [
          { exerciseId: "curl", performedExerciseId: "curl", wasSwapped: false, sets: [{ weightKg: 10, reps: 8, completedAt: new Date(), setNumber: 1 }] },
          { exerciseId: "curl", performedExerciseId: "curl", wasSwapped: false, sets: [{ weightKg: 10, reps: 8, completedAt: new Date(), setNumber: 1 }] },
        ],
      }),
    ];
    const logged = loggedExercises(history);
    expect(logged.find((item) => item.id === "leg_press")?.points.map((point) => point.weight)).toEqual([50, 70]);
    expect(mostImproved(logged)).toEqual({ id: "leg_press", start: 50, current: 70, gain: 20 });
    expect(
      mostImproved([
        { id: "small", points: [{ at: 1, weight: 10, reps: [8] }, { at: 2, weight: 12, reps: [8] }] },
        { id: "large", points: [{ at: 1, weight: 10, reps: [8] }, { at: 2, weight: 30, reps: [8] }] },
        { id: "later", points: [{ at: 1, weight: 40, reps: [8] }, { at: 2, weight: 41, reps: [8] }] },
      ]),
    ).toEqual({ id: "large", start: 10, current: 30, gain: 20 });
    expect(mostImproved([{ id: "once", points: [{ at: 1, weight: 10, reps: [8] }] }])).toBeNull();
    expect(mostImproved([{ id: "bad", points: [undefined as never, { at: 1, weight: 1, reps: [1] }] }])).toBeNull();
    expect(mostImproved([{ id: "tail", points: [{ at: 1, weight: 1, reps: [1] }, undefined as never] }])).toBeNull();
  });

  it("marks only this month and groups direct training", () => {
    const now = new Date(2026, 8, 27);
    const cells = monthCells(
      [{ completedAt: new Date(2026, 8, 26) }, { completedAt: new Date(2026, 7, 26) }, {}],
      now,
    );
    expect(cells[0]?.date).toBe(0);
    expect(cells.find((cell) => cell.date === 26)?.done).toBe(true);
    expect(monthCells([], new Date(2026, 2, 1))[0]?.date).toBe(0);
    expect(monthCells([{ completedAt: "2026-09-26T12:00:00" }], now).find((cell) => cell.date === 26)?.done).toBe(true);
    expect(muscleBars([
      session({
        id: "old",
        completedAt: new Date("2026-01-01"),
        exercises: [{ exerciseId: "leg_press", performedExerciseId: "leg_press", wasSwapped: false, sets: [{ weightKg: 20, reps: 8, completedAt: new Date(), setNumber: 1 }] }],
      }),
      session({
        id: "now",
        completedAt: new Date("2026-09-26T10:00:00"),
        exercises: [
          { exerciseId: "rest", performedExerciseId: "rest", wasSwapped: false, sets: [{ weightKg: 10, reps: 0, completedAt: new Date(), setNumber: 1 }] },
          { exerciseId: "missing", performedExerciseId: "missing", wasSwapped: false, sets: [{ weightKg: 10, reps: 8, completedAt: new Date(), setNumber: 1 }] },
          { exerciseId: "leg_press", performedExerciseId: "", wasSwapped: false, sets: [{ weightKg: 15, reps: 8, completedAt: new Date(), setNumber: 1 }, { weightKg: 15, reps: 0, completedAt: new Date(), setNumber: 2 }] },
          { exerciseId: "leg_press", performedExerciseId: "leg_press", wasSwapped: false, sets: [{ weightKg: 15, reps: 8, completedAt: new Date(), setNumber: 1 }] },
        ],
      }),
    ], now)).toEqual([
      { muscle: "quads", sets: 2 },
      { muscle: "glutes", sets: 2 },
    ]);
  });

  it("keeps a bar for recent weight, minutes, and bodyweight reps", () => {
    const set = (weightKg: number, reps: number) => ({ weightKg, reps, completedAt: new Date(), setNumber: 1 });
    const history = [
      session({ id: "open", exercises: [{ exerciseId: "machine_chest_press", performedExerciseId: "machine_chest_press", wasSwapped: false, sets: [set(40, 8)] }] }),
      session({
        id: "chest-1",
        completedAt: new Date("2026-09-01T10:00:00"),
        exercises: [{ exerciseId: "machine_chest_press", performedExerciseId: "machine_chest_press", wasSwapped: false, sets: [set(40, 8), { ...set(50, 6), setNumber: 2 }, { ...set(10, 0), setNumber: 3 }] }],
      }),
      session({
        id: "mixed",
        completedAt: new Date("2026-09-20T10:00:00"),
        exercises: [
          { exerciseId: "machine_chest_press", performedExerciseId: "machine_chest_press", wasSwapped: false, sets: [set(60, 8)] },
          { exerciseId: "bike_cycle", performedExerciseId: "bike_cycle", wasSwapped: false, sets: [set(0, 10), { ...set(0, 5), setNumber: 2 }] },
          { exerciseId: "pushup", performedExerciseId: "pushup", wasSwapped: false, sets: [set(0, 8), { ...set(0, 6), setNumber: 2 }] },
          { exerciseId: "pushup", performedExerciseId: "pushup", wasSwapped: false, sets: [set(0, 99)] },
        ],
      }),
    ];
    expect(recentTracks([])).toEqual([]);
    const tracks = recentTracks(history);
    expect(tracks.map((track) => track.id)).toEqual(["machine_chest_press", "bike_cycle", "pushup"]);
    expect(tracks[0]).toEqual({
      id: "machine_chest_press",
      kind: "weight",
      points: [
        { at: new Date("2026-09-01T10:00:00").getTime(), value: 50 },
        { at: new Date("2026-09-20T10:00:00").getTime(), value: 60 },
      ],
    });
    expect(tracks.find((track) => track.id === "bike_cycle")).toMatchObject({ kind: "minutes", points: [{ value: 15 }] });
    expect(tracks.find((track) => track.id === "pushup")).toMatchObject({ kind: "reps", points: [{ value: 14 }] });
    const many = Array.from({ length: 8 }, (_, index) =>
      session({
        id: `day-${index}`,
        completedAt: new Date(2026, 8, index + 1, 10),
        exercises: [{ exerciseId: "machine_chest_press", performedExerciseId: "machine_chest_press", wasSwapped: false, sets: [set(10 + index, 8)] }],
      }),
    );
    expect(recentTracks(many)[0]?.points).toHaveLength(7);
    expect(recentTracks(many, 1)).toHaveLength(1);
    expect(recentTracks([
      session({
        id: "fallback",
        completedAt: new Date("2026-09-21T10:00:00"),
        exercises: [
          { exerciseId: "unknown_move", performedExerciseId: "", wasSwapped: false, sets: [set(0, 4)] },
          { exerciseId: "machine_chest_press", performedExerciseId: "machine_chest_press", wasSwapped: false, sets: [set(20, 0)] },
        ],
      }),
    ])).toEqual([{ id: "unknown_move", kind: "reps", points: [{ at: new Date("2026-09-21T10:00:00").getTime(), value: 4 }] }]);
  });

  it("builds a Monday-aligned year heat", () => {
    const now = new Date(2026, 9, 4);
    const cells = yearHeat(
      [
        session({
          id: "sun",
          startedAt: new Date("2026-10-04T10:00:00"),
          completedAt: new Date("2026-10-04T10:45:00"),
          exercises: [{ exerciseId: "leg_press", performedExerciseId: "leg_press", wasSwapped: false, sets: [{ weightKg: 50, reps: 8, completedAt: new Date("2026-10-04T10:20:00"), setNumber: 1 }] }],
        }),
      ],
      now,
      2,
    );
    expect(cells).toHaveLength(14);
    expect(cells[0]?.key).toBe("2026-09-21");
    expect(cells.find((cell) => cell.key === "2026-10-04")?.minutes).toBeGreaterThan(0);
    expect(cells.at(-1)?.future).toBe(false);
  });

  it("reads balance, idle days, and estimated 1RM from logged sets", () => {
    const now = new Date("2026-10-04T12:00:00");
    const history = [
      session({
        id: "old",
        completedAt: new Date("2026-09-20T10:00:00"),
        exercises: [{ exerciseId: "leg_press", performedExerciseId: "leg_press", wasSwapped: false, sets: [{ weightKg: 80, reps: 8, completedAt: new Date(), setNumber: 1 }] }],
      }),
      session({
        id: "new",
        completedAt: new Date("2026-10-04T10:00:00"),
        exercises: [{ exerciseId: "leg_press", performedExerciseId: "leg_press", wasSwapped: false, sets: [{ weightKg: 100, reps: 5, completedAt: new Date(), setNumber: 1 }] }],
      }),
    ];
    expect(muscleView(history, now, "balance")[0]?.muscle).toBe("quads");
    expect(muscleView(history, now, "idle")[0]?.value).toBe(0);
    expect(exerciseBests(history)[0]).toMatchObject({ id: "leg_press", weightKg: 100, reps: 5 });
  });
});
