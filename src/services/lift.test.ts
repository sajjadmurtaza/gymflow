import { describe, expect, it } from "vitest";
import { BAR_KG, bestEstimated1rm, estimated1rm, platesPerSide, warmupLadder } from "@/services/lift";

describe("lift math", () => {
  it("estimates 1RM only for loaded sets of 12 reps or fewer", () => {
    expect(estimated1rm(100, 1)).toBe(100);
    expect(estimated1rm(100, 5)).toBe(116.7);
    expect(estimated1rm(0, 8)).toBeNull();
    expect(estimated1rm(80, 13)).toBeNull();
    expect(bestEstimated1rm([{ weightKg: 80, reps: 8 }, { weightKg: 90, reps: 3 }, { weightKg: 70, reps: 15 }])).toEqual({
      kg: 101.3,
      weightKg: 80,
      reps: 8,
    });
  });

  it("splits a barbell load onto each side", () => {
    expect(platesPerSide(20)?.plates).toEqual([]);
    expect(platesPerSide(100, BAR_KG)).toEqual({ barKg: 20, sideKg: 40, plates: [25, 15] });
    expect(platesPerSide(77.5)?.plates).toEqual([25, 2.5, 1.25]);
    expect(platesPerSide(15)).toBeNull();
  });

  it("builds a warm-up ladder under the working weight", () => {
    expect(warmupLadder(20)).toEqual([]);
    expect(warmupLadder(100)).toEqual([40, 60, 80]);
  });
});
