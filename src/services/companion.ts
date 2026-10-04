import { azkarUnlockedFor } from "@/data/muslim-names";
import { db } from "@/db";
import { bitCount, dayKeyFromNumber, dayNumber, decodeDay, encodeDay } from "@/services/daily-facts";
import { dayKey } from "@/services/day";
import { mondayIndex } from "@/services/storage";

export const COMPANION_MODULES = ["water", "move", "mind", "meals", "sleep", "fast", "azkar"] as const;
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
  azkar: boolean;
};

export const DEFAULT_COMPANION: CompanionPreferences = {
  id: "local",
  water: true,
  move: true,
  mind: true,
  meals: true,
  sleep: true,
  fast: true,
  azkar: false,
};

/** Hide azkar tracking unless the given name matches and they agreed they are Muslim. */
export function companionForName(
  prefs: CompanionPreferences,
  name: string | null | undefined,
  muslim?: boolean,
): CompanionPreferences {
  if (azkarUnlockedFor({ name, muslim })) return prefs;
  if (!prefs.azkar) return prefs;
  return { ...prefs, azkar: false };
}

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

export function calendarWeekKeys(now: Date): [string, string, string, string, string, string, string] {
  const offset = mondayIndex(now);
  const keys = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now);
    date.setDate(now.getDate() - offset + index);
    return dayKey(date);
  });
  return [keys[0], keys[1], keys[2], keys[3], keys[4], keys[5], keys[6]] as [string, string, string, string, string, string, string];
}

function shiftKey(key: string, days: number): string {
  const date = new Date(Number(key.slice(0, 4)), Number(key.slice(5, 7)) - 1, Number(key.slice(8, 10)));
  date.setDate(date.getDate() + days);
  return dayKey(date);
}

export function trendDateKeys(now: Date, weeks = 8): string[] {
  const end = calendarWeekKeys(now)[6];
  let cursor = shiftKey(calendarWeekKeys(now)[0], -(Math.max(1, weeks) - 1) * 7);
  const keys: string[] = [];
  while (cursor <= end) {
    keys.push(cursor);
    cursor = shiftKey(cursor, 1);
  }
  return keys;
}

export type DayMark = "later" | "blank" | "open" | "part" | "full";

export type WeekDay = { date: string; mark: DayMark; completed: number; eligible: number };

export type WeekGlance = {
  start: string;
  end: string;
  completed: number;
  eligible: number;
  percent: number | null;
  days: WeekDay[];
};

export function weekGlance(rows: DailySummary[], now: Date): WeekGlance {
  const keys = calendarWeekKeys(now);
  const today = dayKey(now);
  const start = keys[0];
  const end = keys[6];
  const kept = rows.filter((row) => row.date >= start && row.date <= end && row.date <= today);
  const byDate = new Map(kept.map((row) => [row.date, row]));
  const days = keys.map((date): WeekDay => {
    if (date > today) return { date, mark: "later", completed: 0, eligible: 0 };
    const row = byDate.get(date);
    if (!row || row.enabledCount === 0) return { date, mark: "blank", completed: 0, eligible: row?.enabledCount ?? 0 };
    if (row.completedCount <= 0) return { date, mark: "open", completed: 0, eligible: row.enabledCount };
    if (row.completedCount >= row.enabledCount) return { date, mark: "full", completed: row.completedCount, eligible: row.enabledCount };
    return { date, mark: "part", completed: row.completedCount, eligible: row.enabledCount };
  });
  const completed = kept.reduce((sum, row) => sum + row.completedCount, 0);
  const eligible = kept.reduce((sum, row) => sum + row.enabledCount, 0);
  return { start, end, completed, eligible, percent: share(completed, eligible), days };
}

export function weekChange(rows: DailySummary[], now: Date): number | null {
  const current = weekGlance(rows, now).percent;
  const priorDate = new Date(now);
  priorDate.setDate(now.getDate() - 7);
  const prior = weekGlance(rows, priorDate);
  if (current == null || prior.percent == null) return null;
  const delta = current - prior.percent;
  return delta === 0 ? null : delta;
}

export type ModulePace = { name: CompanionModule; done: number; eligible: number; percent: number | null };

export function modulePace(rows: DailySummary[]): ModulePace[] {
  return COMPANION_MODULES.map((name) => {
    const eligibleRows = rows.filter((row) => row[name] !== "off");
    const done = eligibleRows.filter((row) => row[name] === "done").length;
    return { name, done, eligible: eligibleRows.length, percent: done > 0 ? share(done, eligibleRows.length) : null };
  });
}

export type WeekPercent = { start: string; percent: number };

export function weeklyPercents(rows: DailySummary[], now: Date, weeks = 8): WeekPercent[] {
  const starts = trendDateKeys(now, weeks).filter((_, index) => index % 7 === 0);
  const today = dayKey(now);
  return starts.flatMap((start) => {
    const end = shiftKey(start, 6);
    const slice = rows.filter((row) => row.date >= start && row.date <= end && row.date <= today);
    const percent = share(
      slice.reduce((sum, row) => sum + row.completedCount, 0),
      slice.reduce((sum, row) => sum + row.enabledCount, 0),
    );
    return percent == null ? [] : [{ start, percent }];
  });
}

export function showAllTime(earliest: string | null, weekStart: string, eligible: number): boolean {
  return earliest != null && eligible > 0 && earliest < weekStart;
}

export async function earliestSummaryDate(): Promise<string | null> {
  const row = await db.days.orderBy("day").first();
  return row ? dayKeyFromNumber(row.day) : null;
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

export async function loadCompanionPrefs(): Promise<CompanionPreferences> {
  const saved = await db.companionPreferences.get("local");
  return { ...DEFAULT_COMPANION, ...saved, id: "local" };
}

export async function saveCompanionPrefs(next: CompanionPreferences): Promise<CompanionPreferences> {
  const saved: CompanionPreferences = { ...next, id: "local" };
  await db.companionPreferences.put(saved);
  return saved;
}

function summaryOf(facts: { day: number; enabledMask: number; completedMask: number }): DailySummary {
  const decoded = decodeDay(facts);
  return {
    date: decoded.date,
    enabledCount: bitCount(facts.enabledMask),
    completedCount: bitCount(facts.completedMask),
    ...decoded.marks,
  };
}

/** All-time totals come from the day rows. Nothing stores a percentage. */
export async function loadCompanionAggregate(): Promise<CompanionAggregate> {
  let eligible = 0;
  let completed = 0;
  await db.days.orderBy("day").each((row) => {
    eligible += bitCount(row.enabledMask);
    completed += bitCount(row.completedMask);
  });
  return { id: "local", eligible, completed };
}

export async function loadDailySummaries(dates: string[]): Promise<DailySummary[]> {
  const keys = dates.map(dayNumber).filter((day) => Number.isInteger(day));
  const rows = await db.days.bulkGet(keys);
  return rows.filter((row) => row !== undefined).map((row) => summaryOf(row));
}

export async function commitCompanionDay(next: DailySummary): Promise<CompanionAggregate> {
  await db.days.put(encodeDay(next.date, next));
  return loadCompanionAggregate();
}
