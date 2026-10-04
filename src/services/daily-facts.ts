/** Companion modules. UI code never reads the bits. */
export const FACT_MODULES = ["water", "move", "mind", "meals", "sleep", "fast", "azkar"] as const;

export type FactModule = (typeof FACT_MODULES)[number];

export type FactMark = "off" | "open" | "done";

/** One calendar day. YYYYMMDD so a range query sorts and DevTools stay readable. */
export type DailyFacts = {
  day: number;
  enabledMask: number;
  completedMask: number;
};

const BIT: Record<FactModule, number> = {
  water: 1 << 0,
  move: 1 << 1,
  mind: 1 << 2,
  meals: 1 << 3,
  sleep: 1 << 4,
  fast: 1 << 5,
  azkar: 1 << 6,
};

export function dayNumber(key: string): number {
  return Number(key.slice(0, 4) + key.slice(5, 7) + key.slice(8, 10));
}

export function dayKeyFromNumber(day: number): string {
  const text = String(day);
  return `${text.slice(0, 4)}-${text.slice(4, 6)}-${text.slice(6, 8)}`;
}

export function bitCount(mask: number): number {
  let count = 0;
  let rest = mask;
  while (rest > 0) {
    count += rest & 1;
    rest >>= 1;
  }
  return count;
}

export function moduleOn(mask: number, name: FactModule): boolean {
  return (mask & BIT[name]) !== 0;
}

export function encodeDay(date: string, marks: Partial<Record<FactModule, FactMark>>): DailyFacts {
  let enabledMask = 0;
  let completedMask = 0;
  for (const name of FACT_MODULES) {
    const mark = marks[name];
    if (mark !== "open" && mark !== "done") continue;
    enabledMask |= BIT[name];
    if (mark === "done") completedMask |= BIT[name];
  }
  return { day: dayNumber(date), enabledMask, completedMask };
}

export function decodeDay(facts: DailyFacts): { date: string; marks: Record<FactModule, FactMark> } {
  const marks = Object.fromEntries(
    FACT_MODULES.map((name) => [name, markOf(facts, name)]),
  ) as Record<FactModule, FactMark>;
  return { date: dayKeyFromNumber(facts.day), marks };
}

function markOf(facts: DailyFacts, name: FactModule): FactMark {
  if (!moduleOn(facts.enabledMask, name)) return "off";
  return moduleOn(facts.completedMask, name) ? "done" : "open";
}
