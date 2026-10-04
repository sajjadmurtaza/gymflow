import { describe, expect, it } from "vitest";
import { chartBounds, goalKg, weighDelta, type WeighIn } from "@/services/weigh";

describe("weigh-ins", () => {
  it("places a lose goal below current weight", () => {
    expect(goalKg(80, 175, "lose")).toBe(67);
    expect(goalKg(80, undefined, "lose")).toBe(75);
    expect(goalKg(70, 175, "keep")).toBe(70);
    expect(goalKg(70, 175, "gain")).toBe(73);
  });

  it("reads the last change and chart range", () => {
    const rows: WeighIn[] = [
      { day: "2026-08-01", kg: 82 },
      { day: "2026-09-01", kg: 80 },
      { day: "2026-10-01", kg: 78 },
    ];
    expect(weighDelta(rows)).toBe(-2);
    expect(weighDelta([])).toBeNull();
    const bounds = chartBounds(rows, 77);
    expect(bounds.min).toBeLessThan(77);
    expect(bounds.max).toBeGreaterThan(82);
  });
});
