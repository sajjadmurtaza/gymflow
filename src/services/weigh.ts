import { db } from "@/db";
import { dayKey } from "@/services/day";
import type { WeightAim } from "@/services/energy";

export type WeighIn = {
  day: string;
  kg: number;
};

export async function loadWeighIns(): Promise<WeighIn[]> {
  return db.weighIns.orderBy("day").toArray();
}

export async function saveWeighIn(kg: number, now = new Date()): Promise<WeighIn> {
  const row = { day: dayKey(now), kg };
  await db.weighIns.put(row);
  return row;
}

export function goalKg(weight: number, heightCm: number | undefined, aim: WeightAim): number {
  if (aim === "keep") return weight;
  if (aim === "lose") {
    const lean = heightCm ? Math.round(22 * (heightCm / 100) ** 2) : weight - 5;
    return Math.max(40, Math.min(weight - 1, lean));
  }
  return Math.min(150, weight + 3);
}

export function weighDelta(rows: WeighIn[]): number | null {
  if (rows.length < 2) return null;
  const last = rows[rows.length - 1];
  const prior = rows[rows.length - 2];
  if (!last || !prior) return null;
  return Math.round((last.kg - prior.kg) * 10) / 10;
}

export function chartBounds(rows: WeighIn[], goal: number | null): { min: number; max: number } {
  const values = rows.map((row) => row.kg);
  if (goal != null) values.push(goal);
  if (values.length === 0) return { min: 0, max: 1 };
  const low = Math.min(...values);
  const high = Math.max(...values);
  const pad = Math.max(0.5, (high - low) * 0.15);
  return { min: low - pad, max: high + pad };
}
