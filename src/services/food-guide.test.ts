import { describe, expect, it } from "vitest";
import { FOOD_GROUPS, FOODS } from "@/data/foods";
import { guideFoods, plateEnergy, portionEnergy } from "@/services/food-guide";

describe("food calorie guide", () => {
  it("covers the major groups with searchable estimates", () => {
    expect(FOODS.length).toBeGreaterThanOrEqual(100);
    expect(new Set(FOODS.flatMap((item) => item.groups))).toEqual(new Set(FOOD_GROUPS));
    expect(guideFoods("  ", null)).toEqual([]);
    expect(guideFoods("rice", null).some((item) => item.id === "white-rice")).toBe(true);
    expect(guideFoods("pakistani roti", null).some((item) => item.id === "roti")).toBe(true);
    expect(guideFoods("rice", "pakistani").every((item) => item.groups.includes("pakistani"))).toBe(true);
    expect(guideFoods("zzznone", "japanese")).toEqual([]);
    expect(guideFoods("", "fruits").length).toBeGreaterThan(5);

    const biryani = FOODS.find((item) => item.id === "chicken-biryani")!;
    const regular = portionEnergy(biryani, 1);
    if (!regular) throw new Error("missing biryani portion");
    expect(regular.kcal).toBeGreaterThanOrEqual(500);
    expect(regular.kcal).toBeLessThanOrEqual(600);
    expect(regular.high).toBeGreaterThan(regular.low);

    const banana = FOODS.find((item) => item.id === "banana")!;
    const medium = portionEnergy(banana, 1);
    expect(medium).toEqual({ kcal: medium?.kcal, low: medium?.kcal, high: medium?.kcal });
    expect(portionEnergy(banana, 9)).toBeNull();

    const plate = plateEnergy([
      { foodId: "chicken-biryani", portionIndex: 1 },
      { foodId: "yogurt", portionIndex: 0 },
      { foodId: "missing", portionIndex: 0 },
      { foodId: "banana", portionIndex: 9 },
    ]);
    expect(plate.kcal).toBe(regular.kcal + (portionEnergy(FOODS.find((item) => item.id === "yogurt")!, 0)?.kcal ?? 0));
    expect(plate.high).toBeGreaterThanOrEqual(plate.low);
    expect(plateEnergy([])).toEqual({ kcal: 0, low: 0, high: 0 });
  });
});
