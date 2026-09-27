import { describe, expect, it } from "vitest";
import { bodyStats, energyPlan, maintenanceCalories, restingCalories, wholeMeasure } from "@/services/energy";

const man = {
  age: 30,
  sex: "man" as const,
  heightCm: 175,
  weightKg: 80,
  activity: "moderate" as const,
  goal: "fat_loss" as const,
};

describe("energy estimates", () => {
  it("uses Mifflin–St Jeor, then activity, then a goal band", () => {
    expect(restingCalories(man)).toBeCloseTo(1748.75);
    expect(restingCalories({ ...man, sex: "woman" })).toBeCloseTo(1582.75);
    expect(maintenanceCalories(1750, "sedentary")).toBeCloseTo(2100);
    expect(maintenanceCalories(1750, "light")).toBeCloseTo(2406.25);
    expect(maintenanceCalories(1750, "moderate")).toBeCloseTo(2712.5);
    expect(maintenanceCalories(1750, "very")).toBeCloseTo(3018.75);
    expect(maintenanceCalories(1750, "extreme")).toBeCloseTo(3325);
    const plan = energyPlan(man);
    if (!plan) throw new Error("missing plan");
    expect(plan.bmi).toBe(26.1);
    expect(plan.bmr).toBe(1750);
    expect(plan.maintenance).toBe(2700);
    expect(plan.aim).toBe("lose");
    expect(plan.reason).toBe("high");
    expect(plan.weeklyKg).toBe(0.5);
    expect(plan.activity).toBe("moderate");
    expect(plan.start).toBe(2150);
    expect(plan.low).toBe(2150);
    expect(plan.high).toBe(2450);
    expect(energyPlan({ ...man, goal: "muscle_gain" })?.aim).toBe("gain");
    const fit = { ...man, weightKg: 70, goal: "strength" as const };
    expect(energyPlan(fit)?.aim).toBe("keep");
    expect(energyPlan(fit)?.weeklyKg).toBe(0);
    expect(energyPlan({ ...fit, goal: "endurance" })?.aim).toBe("keep");
    expect(energyPlan({ ...fit, goal: "general_fitness" })?.aim).toBe("keep");
    const build = energyPlan({ ...fit, goal: "muscle_gain" });
    expect(build?.aim).toBe("gain");
    expect(build?.reason).toBe("fit-gain");
    expect(build?.start).toBe(2850);
    expect(energyPlan({ ...fit, goal: "fat_loss" })?.reason).toBe("fit-lose");
    const thin = energyPlan({ ...man, weightKg: 50, goal: "fat_loss" });
    expect(thin?.bmi).toBe(16.3);
    expect(thin?.aim).toBe("gain");
    expect(thin?.reason).toBe("low");
    expect(thin?.weeklyKg).toBe(0.5);
    const heavy = energyPlan({ ...man, weightKg: 110, goal: "fat_loss" });
    expect(heavy?.aim).toBe("lose");
    expect(heavy?.weeklyKg).toBe(0.75);
    expect(energyPlan({ ...man, weightKg: 110, goal: "strength" })?.aim).toBe("keep");
  });

  it("refuses incomplete bodies and keeps a small person above the floor", () => {
    expect(bodyStats({})).toBeNull();
    expect(energyPlan({ age: 30 })).toBeNull();
    expect(energyPlan({ age: 30, sex: "man" })).toBeNull();
    expect(energyPlan({ age: 30, sex: "man", heightCm: 175 })).toBeNull();
    expect(energyPlan({ age: 30, sex: "man", heightCm: 175, weightKg: 80 })).toBeNull();
    expect(energyPlan({ age: 30, sex: "man", heightCm: 175, weightKg: 80, activity: "moderate" })).toBeNull();
    expect(energyPlan({ ...man, age: 14 })).toBeNull();
    expect(energyPlan({ ...man, age: 15 })).not.toBeNull();
    expect(energyPlan({ ...man, age: 70 })).not.toBeNull();
    expect(energyPlan({ ...man, age: 71 })).toBeNull();
    expect(energyPlan({ ...man, age: 30.5 })).toBeNull();
    expect(energyPlan({ ...man, age: Number.NaN })).toBeNull();
    expect(energyPlan({ ...man, heightCm: 119 })).toBeNull();
    expect(energyPlan({ ...man, heightCm: 120 })).not.toBeNull();
    expect(energyPlan({ ...man, heightCm: 250 })).not.toBeNull();
    expect(energyPlan({ ...man, heightCm: 251 })).toBeNull();
    expect(energyPlan({ ...man, heightCm: 175.5 })).toBeNull();
    expect(energyPlan({ ...man, weightKg: 39 })).toBeNull();
    expect(energyPlan({ ...man, weightKg: 40 })).not.toBeNull();
    expect(energyPlan({ ...man, weightKg: 150 })).not.toBeNull();
    expect(energyPlan({ ...man, weightKg: 151 })).toBeNull();
    expect(energyPlan({ ...man, weightKg: 80.5 })).toBeNull();
    expect(wholeMeasure("", 120, 250)).toBe("");
    expect(wholeMeasure("345555555555555", 120, 250)).toBeNull();
    expect(wholeMeasure("12", 120, 250)).toBe("12");
    expect(wholeMeasure("11", 120, 250)).toBeNull();
    expect(wholeMeasure("175a", 120, 250)).toBe("175");
    expect(wholeMeasure("250", 120, 250)).toBe("250");
    expect(wholeMeasure("251", 120, 250)).toBeNull();
    expect(wholeMeasure("4", 40, 150)).toBe("4");
    expect(wholeMeasure("39", 40, 150)).toBeNull();
    expect(wholeMeasure("40", 40, 150)).toBe("40");
    expect(wholeMeasure("150", 40, 150)).toBe("150");
    expect(wholeMeasure("151", 40, 150)).toBeNull();
    expect(wholeMeasure("80.5", 40, 150)).toBeNull();
    const small = energyPlan({
      age: 60,
      sex: "woman",
      heightCm: 150,
      weightKg: 45,
      activity: "sedentary",
      goal: "fat_loss",
    });
    expect(small?.aim).toBe("keep");
    expect(small?.start).toBeGreaterThanOrEqual(1200);
  });
});
