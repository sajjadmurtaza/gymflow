import "fake-indexeddb/auto";
import { describe, expect, it } from "vitest";
import { db } from "@/db";
import {
  DEFAULT_COMPANION,
  commitCompanionDay,
  loadCompanionAggregate,
  loadCompanionPrefs,
  loadDailySummaries,
  moduleMark,
  nextAggregate,
  saveCompanionPrefs,
  share,
  summaryFrom,
  weekShares,
  weekDateKeys,
} from "@/services/companion";

const flags = { water: true, move: false, mind: true, meals: false, sleep: true, fast: false };
const savedChoice = { ...DEFAULT_COMPANION, mind: false, meals: false, fast: false };

describe("companion progress", () => {
  it("starts with every companion preference on", async () => {
    await db.delete();
    await db.open();
    expect(await loadCompanionAggregate()).toEqual({ id: "local", eligible: 0, completed: 0 });
    expect(await loadCompanionPrefs()).toEqual(DEFAULT_COMPANION);
    expect(DEFAULT_COMPANION).toMatchObject({ water: true, move: true, mind: true, meals: true, sleep: true, fast: true });
    const saved = await saveCompanionPrefs({ ...DEFAULT_COMPANION, mind: false, fast: false });
    expect(await loadCompanionPrefs()).toEqual(saved);
    expect(moduleMark(false, true)).toBe("off");
    expect(moduleMark(true, false)).toBe("open");
    expect(moduleMark(true, true)).toBe("done");
  });

  it("counts only enabled modules and keeps a past day when today changes", async () => {
    await db.delete();
    await db.open();
    const monday = summaryFrom("2032-01-05", savedChoice, flags);
    expect(monday.enabledCount).toBe(3);
    expect(monday.completedCount).toBe(2);
    expect(monday.mind).toBe("off");
    expect(await commitCompanionDay(monday)).toEqual({ id: "local", eligible: 3, completed: 2 });

    const tuesday = summaryFrom("2032-01-06", savedChoice, { ...flags, meals: true, water: false });
    expect(await commitCompanionDay(tuesday)).toEqual({ id: "local", eligible: 6, completed: 3 });
    const revised = summaryFrom("2032-01-06", { ...savedChoice, water: false }, { ...flags, water: false });
    expect(await commitCompanionDay(revised)).toEqual({ id: "local", eligible: 5, completed: 3 });
    expect(await loadDailySummaries(["2032-01-05", "2032-01-06", "missing"])).toEqual([monday, revised]);
    expect(await loadCompanionAggregate()).toEqual({ id: "local", eligible: 5, completed: 3 });
    expect(nextAggregate({ id: "local", eligible: 1, completed: 1 }, { ...revised, enabledCount: 9, completedCount: 9 }, revised).eligible).toBe(0);
  });

  it("derives week and all-time percentages without storing them", () => {
    const rows = [
      summaryFrom("2032-01-05", savedChoice, flags),
      summaryFrom("2032-01-06", savedChoice, { ...flags, water: false, sleep: false }),
    ];
    expect(weekShares(rows).overall).toBe(33);
    expect(weekShares(rows).modules).toEqual({ water: 50, move: 0, mind: null, meals: null, sleep: 50, fast: null });
    expect(weekShares([])).toEqual({
      overall: null,
      modules: { water: null, move: null, mind: null, meals: null, sleep: null, fast: null },
    });
    expect(share(1, 0)).toBeNull();
    expect(share(1, 3)).toBe(33);
    expect(weekDateKeys(new Date(2026, 8, 28, 12))).toEqual(["2026-09-28"]);
    expect(weekDateKeys(new Date(2026, 8, 27, 12))).toHaveLength(7);
  });
});
