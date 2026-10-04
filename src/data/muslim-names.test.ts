import { describe, expect, it } from "vitest";
import {
  MUSLIM_GIVEN_NAMES,
  OTHER_GIVEN_NAMES,
  azkarPromptDue,
  azkarUnlockedFor,
  givenNameTokens,
  isMuslimGivenName,
  normalizePersonName,
} from "@/data/muslim-names";

describe("muslim given names", () => {
  it("lists at least two thousand Muslim spellings and two thousand other given names, with no overlap", () => {
    expect(MUSLIM_GIVEN_NAMES.length).toBeGreaterThanOrEqual(2000);
    expect(OTHER_GIVEN_NAMES.length).toBeGreaterThanOrEqual(2000);
    const muslim = new Set(MUSLIM_GIVEN_NAMES.map((name) => name.toLowerCase()));
    const other = new Set(OTHER_GIVEN_NAMES.map((name) => name.toLowerCase()));
    expect(muslim.size).toBe(MUSLIM_GIVEN_NAMES.length);
    expect(other.size).toBe(OTHER_GIVEN_NAMES.length);
    expect([...muslim].filter((name) => other.has(name))).toEqual([]);
  });

  it("matches each word in a spaced name, or the one word if that is all they typed", () => {
    expect(givenNameTokens("Sajjad Murtaza")).toEqual(["sajjad", "murtaza"]);
    expect(givenNameTokens("Sajjad")).toEqual(["sajjad"]);
    expect(isMuslimGivenName("Sajjad")).toBe(true);
    expect(isMuslimGivenName("Murtaza")).toBe(true);
    expect(isMuslimGivenName("Sajjad Murtaza")).toBe(true);
    expect(isMuslimGivenName("fatima-zahra")).toBe(true);
    expect(isMuslimGivenName("  IQRA  ")).toBe(true);
    for (const name of ["Sajjad", "Iqra", "Mustafa", "Moazzan", "Saad", "Khawar", "Ihtisham", "Fatima"]) {
      expect(isMuslimGivenName(name)).toBe(true);
    }
  });

  it("treats a close English spelling as Muslim when it is not a known other given name", () => {
    expect(isMuslimGivenName("Sajad")).toBe(true);
    expect(isMuslimGivenName("Muhammed")).toBe(true);
    expect(isMuslimGivenName("Abdulrahmn")).toBe(true);
  });

  it("does not ask when the given name is a common Christian, Hindu, or other non-Muslim name", () => {
    expect(isMuslimGivenName("")).toBe(false);
    expect(isMuslimGivenName(null)).toBe(false);
    expect(isMuslimGivenName("Christopher")).toBe(false);
    expect(isMuslimGivenName("Alex Smith")).toBe(false);
    expect(isMuslimGivenName("Jennifer")).toBe(false);
    expect(isMuslimGivenName("Rahul")).toBe(false);
    expect(isMuslimGivenName("Priya Sharma")).toBe(false);
    expect(isMuslimGivenName("John")).toBe(false);
    expect(azkarPromptDue({ name: "Christopher" })).toBe(false);
    expect(azkarPromptDue({ name: "Rahul" })).toBe(false);
    expect(normalizePersonName("Sajjád")).toBe("sajjad");
  });

  it("still matches when one word is Muslim even if another word is not", () => {
    expect(isMuslimGivenName("John Ahmed")).toBe(true);
    expect(azkarPromptDue({ name: "John Ahmed" })).toBe(true);
  });

  it("unlocks azkar only after they agree they are Muslim", () => {
    expect(azkarUnlockedFor({ name: "Sajjad" })).toBe(false);
    expect(azkarUnlockedFor({ name: "Sajjad", muslim: false })).toBe(false);
    expect(azkarUnlockedFor({ name: "Sajjad", muslim: true })).toBe(true);
    expect(azkarUnlockedFor({ name: "Christopher", muslim: true })).toBe(false);
    expect(azkarPromptDue({ name: "Sajjad" })).toBe(true);
    expect(azkarPromptDue({ name: "Sajjad", muslim: true })).toBe(false);
  });
});
