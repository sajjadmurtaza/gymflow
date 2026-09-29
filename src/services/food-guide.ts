import { FOODS, type Food, type FoodGroup } from "@/data/foods";

export type PortionEnergy = {
  kcal: number;
  low: number;
  high: number;
};

export type PlateLine = {
  foodId: string;
  portionIndex: number;
};

const PREPARED_SPREAD = 0.2;

function round10(value: number): number {
  return Math.round(value / 10) * 10;
}

export function guideFoods(query: string, group: FoodGroup | null): Food[] {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0 && !group) return [];
  return FOODS.filter((item) => {
    if (group && !item.groups.includes(group)) return false;
    if (words.length === 0) return true;
    const haystack = [item.name, ...item.aliases, ...item.groups].join(" ").toLowerCase();
    return words.every((word) => haystack.includes(word));
  });
}

export function portionEnergy(food: Food, portionIndex: number): PortionEnergy | null {
  const portion = food.portions[portionIndex];
  if (!portion) return null;
  const kcal = round10((food.kcalPer100g * portion.grams) / 100);
  if (food.kind === "plain") return { kcal, low: kcal, high: kcal };
  return { kcal, low: round10(kcal * (1 - PREPARED_SPREAD)), high: round10(kcal * (1 + PREPARED_SPREAD)) };
}

export function plateEnergy(lines: PlateLine[]): PortionEnergy {
  const parts = lines.flatMap((line) => {
    const food = FOODS.find((item) => item.id === line.foodId);
    const energy = food ? portionEnergy(food, line.portionIndex) : null;
    return energy ? [energy] : [];
  });
  return {
    kcal: parts.reduce((sum, part) => sum + part.kcal, 0),
    low: parts.reduce((sum, part) => sum + part.low, 0),
    high: parts.reduce((sum, part) => sum + part.high, 0),
  };
}
