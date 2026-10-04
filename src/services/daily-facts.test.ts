import { describe, expect, it } from "vitest";
import { bitCount, dayKeyFromNumber, dayNumber, decodeDay, encodeDay, moduleOn } from "@/services/daily-facts";

const marks = {
  water: "done",
  move: "open",
  mind: "off",
  meals: "off",
  sleep: "off",
  fast: "done",
  azkar: "off",
} as const;

describe("daily facts", () => {
  it("stores one day as two masks and reads the marks back", () => {
    const facts = encodeDay("2026-09-27", marks);
    expect(dayNumber("2026-09-27")).toBe(20260927);
    expect(facts).toEqual({ day: 20260927, enabledMask: 1 + 2 + 32, completedMask: 1 + 32 });
    expect(bitCount(0)).toBe(0);
    expect(bitCount(facts.enabledMask)).toBe(3);
    expect(bitCount(2)).toBe(1);
    expect(moduleOn(facts.enabledMask, "move")).toBe(true);
    expect(moduleOn(facts.enabledMask, "mind")).toBe(false);
    expect(decodeDay(facts)).toEqual({ date: "2026-09-27", marks });
    expect(dayKeyFromNumber(facts.day)).toBe("2026-09-27");
  });
});
