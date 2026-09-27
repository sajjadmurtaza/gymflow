import { db } from "@/db";
import { dayKey } from "@/services/day";
import { mondayIndex } from "@/services/storage";

export const COMPANION_MODULES = ["water", "move", "mind", "meals", "sleep", "fast"] as const;
export type CompanionModule = (typeof COMPANION_MODULES)[number];
export type ModuleMark = "off" | "open" | "done";

export type CompanionPreferences = {
  id: "local";
  water: boolean;
  move: boolean;
  mind: boolean;
  meals: boolean;
  sleep: boolean;
  fast: boolean;
};

export const DEFAULT_COMPANION: CompanionPreferences = {
  id: "local",
  water: true,
  move: true,
  mind: false,
  meals: false,
  sleep: true,
  fast: false,
};

export type CompanionFlags = Record<CompanionModule, boolean>;

export type DailySummary = {
  date: string;
  enabledCount: number;
  completedCount: number;
} & Record<CompanionModule, ModuleMark>;

export type CompanionAggregate = {
  id: "local";
  eligible: number;
  completed: number;
};

const EMPTY_TOTAL: CompanionAggregate = { id: "local", eligible: 0, completed: 0 };

export function weekDateKeys(now: Date): string[] {
  const offset = mondayIndex(now);
  return Array.from({ length: offset + 1 }, (_, index) => {
    const date = new Date(now);
    date.setDate(now.getDate() - offset + index);
    return dayKey(date);
  });
}

export function moduleMark(enabled: boolean, done: boolean): ModuleMark {
  if (!enabled) return "off";
  return done ? "done" : "open";
}

export function summaryFrom(date: string, prefs: CompanionPreferences, flags: CompanionFlags): DailySummary {
  const modules = Object.fromEntries(COMPANION_MODULES.map((name) => [name, moduleMark(prefs[name], flags[name])])) as Record<CompanionModule, ModuleMark>;
  const marks = COMPANION_MODULES.map((name) => modules[name]);
  return {
    date,
    enabledCount: marks.filter((mark) => mark !== "off").length,
    completedCount: marks.filter((mark) => mark === "done").length,
    ...modules,
  };
}

export function share(completed: number, eligible: number): number | null {
  if (eligible <= 0) return null;
  return Math.round((completed / eligible) * 100);
}

export function weekShares(rows: DailySummary[]): { overall: number | null; modules: Record<CompanionModule, number | null> } {
  const modules = Object.fromEntries(
    COMPANION_MODULES.map((name) => {
      const eligible = rows.filter((row) => row[name] !== "off");
      return [name, share(eligible.filter((row) => row[name] === "done").length, eligible.length)];
    }),
  ) as Record<CompanionModule, number | null>;
  return {
    overall: share(
      rows.reduce((sum, row) => sum + row.completedCount, 0),
      rows.reduce((sum, row) => sum + row.enabledCount, 0),
    ),
    modules,
  };
}

export function nextAggregate(current: CompanionAggregate, previous: DailySummary | undefined, next: DailySummary): CompanionAggregate {
  return {
    id: "local",
    eligible: Math.max(0, current.eligible - (previous?.enabledCount ?? 0) + next.enabledCount),
    completed: Math.max(0, current.completed - (previous?.completedCount ?? 0) + next.completedCount),
  };
}

export async function loadCompanionPrefs(): Promise<CompanionPreferences> {
  return (await db.companionPreferences.get("local")) ?? DEFAULT_COMPANION;
}

export async function saveCompanionPrefs(next: CompanionPreferences): Promise<CompanionPreferences> {
  const saved: CompanionPreferences = { ...next, id: "local" };
  await db.companionPreferences.put(saved);
  return saved;
}

export async function loadCompanionAggregate(): Promise<CompanionAggregate> {
  return (await db.companionAggregate.get("local")) ?? EMPTY_TOTAL;
}

export async function loadDailySummaries(dates: string[]): Promise<DailySummary[]> {
  const rows = await db.dailySummaries.bulkGet(dates);
  return rows.filter((row): row is DailySummary => row !== undefined);
}

export async function commitCompanionDay(next: DailySummary): Promise<CompanionAggregate> {
  return db.transaction("rw", db.dailySummaries, db.companionAggregate, async () => {
    const previous = await db.dailySummaries.get(next.date);
    const current = (await db.companionAggregate.get("local")) ?? EMPTY_TOTAL;
    const saved = nextAggregate(current, previous, next);
    await db.dailySummaries.put(next);
    await db.companionAggregate.put(saved);
    return saved;
  });
}
