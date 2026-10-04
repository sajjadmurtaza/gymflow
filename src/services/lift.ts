const PLATES = [25, 20, 15, 10, 5, 2.5, 1.25] as const;
export const BAR_KG = 20;

/** Epley. Skips bodyweight work and anything above 12 reps. */
export function estimated1rm(weightKg: number, reps: number): number | null {
  if (!(weightKg > 0) || !Number.isInteger(reps) || reps < 1 || reps > 12)
    return null;
  if (reps === 1) return Math.round(weightKg * 10) / 10;
  return Math.round(weightKg * (1 + reps / 30) * 10) / 10;
}

export function bestEstimated1rm(
  sets: { weightKg: number; reps: number }[],
): { kg: number; weightKg: number; reps: number } | null {
  let best: { kg: number; weightKg: number; reps: number } | null = null;
  for (const set of sets) {
    const kg = estimated1rm(set.weightKg, set.reps);
    if (kg == null) continue;
    if (!best || kg > best.kg)
      best = { kg, weightKg: set.weightKg, reps: set.reps };
  }
  return best;
}

export function platesPerSide(
  totalKg: number,
  barKg = BAR_KG,
): { barKg: number; sideKg: number; plates: number[] } | null {
  if (!(totalKg >= barKg)) return null;
  const side = Math.round(((totalKg - barKg) / 2) * 100) / 100;
  const plates: number[] = [];
  let left = side;
  for (const plate of PLATES) {
    while (left + 1e-9 >= plate) {
      plates.push(plate);
      left = Math.round((left - plate) * 100) / 100;
    }
  }
  if (left > 0.05) return null;
  return { barKg, sideKg: side, plates };
}

/** Working-set ladder used by Strong/Hevy-style warm-up calculators. Empty under 40 kg. */
export function warmupLadder(workingKg: number): number[] {
  if (!(workingKg >= 40)) return [];
  const seen = new Set<number>();
  const loads: number[] = [];
  for (const part of [0.4, 0.6, 0.8]) {
    const load = Math.round((workingKg * part) / 2.5) * 2.5;
    if (load < 20 || load >= workingKg || seen.has(load)) continue;
    seen.add(load);
    loads.push(load);
  }
  return loads;
}
