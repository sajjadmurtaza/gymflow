import "fake-indexeddb/auto";
import { describe, expect, it } from "vitest";
import { db } from "@/db";
import {
  DEFAULT_COMPANION,
  calendarWeekKeys,
  companionForName,
  commitCompanionDay,
  earliestSummaryDate,
  loadCompanionAggregate,
  loadCompanionPrefs,
  loadDailySummaries,
  moduleMark,
  modulePace,
  saveCompanionPrefs,
  share,
  showAllTime,
  summaryFrom,
  trendDateKeys,
  weekChange,
  weekDateKeys,
  weekGlance,
  weekShares,
  weeklyPercents,
} from "@/services/companion";

const flags = { water: true, move: false, mind: true, meals: false, sleep: true, fast: false, azkar: false };
const savedChoice = { ...DEFAULT_COMPANION, mind: false, meals: false, fast: false };

describe("companion progress", () => {
  it("starts with companion preferences on except azkar", async () => {
    await db.delete();
    await db.open();
    expect(await loadCompanionAggregate()).toEqual({ id: "local", eligible: 0, completed: 0 });
    expect(await earliestSummaryDate()).toBeNull();
    expect(await loadCompanionPrefs()).toEqual(DEFAULT_COMPANION);
    expect(DEFAULT_COMPANION).toMatchObject({
      water: true,
      move: true,
      mind: true,
      meals: true,
      sleep: true,
      fast: true,
      azkar: false,
    });
    const saved = await saveCompanionPrefs({ ...DEFAULT_COMPANION, mind: false, fast: false });
    expect(await loadCompanionPrefs()).toEqual(saved);
    expect(moduleMark(false, true)).toBe("off");
    expect(moduleMark(true, false)).toBe("open");
    expect(moduleMark(true, true)).toBe("done");
  });

  it("counts only enabled modules and keeps a past day when today changes", async () => {
    await db.delete();
    await db.open();
    const withAzkar = { ...savedChoice, azkar: true };
    const monday = summaryFrom("2032-01-05", withAzkar, flags);
    expect(monday.enabledCount).toBe(4);
    expect(monday.completedCount).toBe(2);
    expect(monday.mind).toBe("off");
    expect(monday.azkar).toBe("open");
    expect(await commitCompanionDay(monday)).toEqual({ id: "local", eligible: 4, completed: 2 });

    const tuesday = summaryFrom("2032-01-06", withAzkar, { ...flags, meals: true, water: false });
    expect(await commitCompanionDay(tuesday)).toEqual({ id: "local", eligible: 8, completed: 3 });
    const revised = summaryFrom("2032-01-06", { ...withAzkar, water: false }, { ...flags, water: false });
    expect(await commitCompanionDay(revised)).toEqual({ id: "local", eligible: 7, completed: 3 });
    expect(await loadDailySummaries(["2032-01-05", "2032-01-07", "2032-01-06", "missing"])).toEqual([monday, revised]);
    expect(await loadCompanionAggregate()).toEqual({ id: "local", eligible: 7, completed: 3 });
    expect(await earliestSummaryDate()).toBe("2032-01-05");
    expect(await db.days.get(20320105)).toMatchObject({ day: 20320105 });
    expect(await db.dailySummaries.count()).toBe(0);
  });

  it("derives week and all-time percentages without storing them", () => {
    const withAzkar = { ...savedChoice, azkar: true };
    const rows = [
      summaryFrom("2032-01-05", withAzkar, flags),
      summaryFrom("2032-01-06", withAzkar, { ...flags, water: false, sleep: false }),
    ];
    expect(weekShares(rows).overall).toBe(25);
    expect(weekShares(rows).modules).toEqual({
      water: 50,
      move: 0,
      mind: null,
      meals: null,
      sleep: 50,
      fast: null,
      azkar: 0,
    });
    expect(weekShares([])).toEqual({
      overall: null,
      modules: { water: null, move: null, mind: null, meals: null, sleep: null, fast: null, azkar: null },
    });
    expect(share(1, 0)).toBeNull();
    expect(share(1, 3)).toBe(33);
    expect(weekDateKeys(new Date(2026, 8, 28, 12))).toEqual(["2026-09-28"]);
    expect(weekDateKeys(new Date(2026, 8, 27, 12))).toHaveLength(7);
  });

  it("reads the week as marks, bars, and a trend only when the days exist", () => {
    const on = { ...DEFAULT_COMPANION, azkar: true };
    const off = {
      ...DEFAULT_COMPANION,
      water: false,
      move: false,
      mind: false,
      meals: false,
      sleep: false,
      fast: false,
      azkar: false,
    };
    const all = { water: true, move: true, mind: true, meals: true, sleep: true, fast: true, azkar: true };
    const one = { water: true, move: false, mind: false, meals: false, sleep: false, fast: false, azkar: false };
    const none = { water: false, move: false, mind: false, meals: false, sleep: false, fast: false, azkar: false };
    const wednesday = new Date(2026, 8, 23, 12);
    const rows = [
      summaryFrom("2026-09-14", on, all),
      summaryFrom("2026-09-21", on, one),
      summaryFrom("2026-09-23", on, none),
      summaryFrom("2026-09-20", off, all),
      summaryFrom("2026-09-01", on, all),
      summaryFrom("2026-09-27", on, all),
    ];
    const glance = weekGlance(rows, wednesday);
    expect(calendarWeekKeys(wednesday)[0]).toBe("2026-09-21");
    expect(glance.days.map((day) => day.mark)).toEqual(["part", "blank", "open", "later", "later", "later", "later"]);
    expect(glance.percent).toBe(share(1, 14));
    expect(weekGlance([summaryFrom("2026-09-21", on, all)], new Date(2026, 8, 21, 12)).days[0]?.mark).toBe("full");
    expect(weekGlance([summaryFrom("2026-09-21", off, all)], new Date(2026, 8, 21, 12)).days[0]?.mark).toBe("blank");
    expect(weekChange([], wednesday)).toBeNull();
    expect(weekChange([summaryFrom("2026-09-21", on, all)], wednesday)).toBeNull();
    expect(weekChange([summaryFrom("2026-09-14", on, all), summaryFrom("2026-09-21", on, all)], wednesday)).toBeNull();
    expect(weekChange(rows, wednesday)).toBe((glance.percent ?? 0) - 100);
    expect(modulePace(rows).find((pace) => pace.name === "water")?.percent).toBe(share(4, 5));
    expect(modulePace([summaryFrom("2026-09-21", on, none)]).every((pace) => pace.percent == null)).toBe(true);
    const trend = weeklyPercents(rows, wednesday, 3);
    expect(trend.map((point) => point.percent)).toEqual([100, glance.percent]);
    expect(weeklyPercents([], wednesday, 2)).toEqual([]);
    expect(trendDateKeys(wednesday, 8)).toHaveLength(56);
    expect(trendDateKeys(wednesday, 0)).toHaveLength(7);
    expect(showAllTime(null, glance.start, 4)).toBe(false);
    expect(showAllTime(glance.start, glance.start, 4)).toBe(false);
    expect(showAllTime("2026-09-01", glance.start, 0)).toBe(false);
    expect(showAllTime("2026-09-01", glance.start, 4)).toBe(true);
  });

  it("keeps azkar off unless the given name matches and they agreed they are Muslim", () => {
    const on = { ...DEFAULT_COMPANION, azkar: true };
    expect(companionForName(on, "Sajjad", true).azkar).toBe(true);
    expect(companionForName(on, "Sajjad").azkar).toBe(false);
    expect(companionForName(on, "Sajjad", false).azkar).toBe(false);
    expect(companionForName(on, "Christopher", true).azkar).toBe(false);
    expect(companionForName(DEFAULT_COMPANION, "Fatima", true).azkar).toBe(false);
  });

  it("fills azkar off for older saved preferences that omit it", async () => {
    await db.delete();
    await db.open();
    await db.companionPreferences.put({
      id: "local",
      water: true,
      move: true,
      mind: true,
      meals: true,
      sleep: true,
      fast: true,
    } as never);
    expect(await loadCompanionPrefs()).toMatchObject({ azkar: false });
  });
});
