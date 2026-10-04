import { describe, expect, it } from "vitest";
import { MUSLIM_GIVEN_NAMES, isMuslimGivenName, normalizePersonName } from "@/data/muslim-names";

describe("muslim given names", () => {
  it("lists at least one thousand common spellings", () => {
    expect(MUSLIM_GIVEN_NAMES.length).toBeGreaterThanOrEqual(1000);
    expect(new Set(MUSLIM_GIVEN_NAMES.map((name) => name.toLowerCase())).size).toBe(MUSLIM_GIVEN_NAMES.length);
  });

  it("matches example names and full profile strings", () => {
    for (const name of ["Sajjad", "Iqra", "Mustafa", "Moazzan", "Saad", "Khawar", "Ihtisham", "Fatima"]) {
      expect(isMuslimGivenName(name)).toBe(true);
    }
    expect(isMuslimGivenName("Sajjad Ahmed")).toBe(true);
    expect(isMuslimGivenName("fatima-zahra")).toBe(true);
    expect(isMuslimGivenName("  IQRA  ")).toBe(true);
  });

  it("rejects empty and non-matching names", () => {
    expect(isMuslimGivenName("")).toBe(false);
    expect(isMuslimGivenName(null)).toBe(false);
    expect(isMuslimGivenName("Christopher")).toBe(false);
    expect(isMuslimGivenName("Alex Smith")).toBe(false);
    expect(normalizePersonName("Sajjád")).toBe("sajjad");
  });
});
