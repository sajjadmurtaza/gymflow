import { afterEach, describe, expect, it } from "vitest";
import { anchorSavedWork, browserStorage, keepFinishedWork, measureStorage } from "@/services/durable";

const empty = { usageBytes: null, quotaBytes: null };

afterEach(() => {
  Reflect.deleteProperty(globalThis, "navigator");
});

describe("durable storage", () => {
  it("measures origin usage and asks to keep finished work once", async () => {
    expect(await measureStorage(undefined)).toEqual(empty);
    expect(await measureStorage({})).toEqual(empty);
    expect(await measureStorage({ estimate: async () => ({}) })).toEqual(empty);
    expect(await measureStorage({ estimate: async () => { throw new Error("quota"); } })).toEqual(empty);
    expect(await measureStorage({ estimate: async () => ({ usage: 1_500_000, quota: 50_000_000 }) })).toEqual({
      usageBytes: 1_500_000,
      quotaBytes: 50_000_000,
    });

    const kept = { persisted: async () => true, persist: async () => false };
    expect(await keepFinishedWork(undefined)).toBe(false);
    expect(await keepFinishedWork({})).toBe(false);
    expect(await keepFinishedWork({ persist: async () => true })).toBe(false);
    expect(await keepFinishedWork(kept)).toBe(true);
    expect(await keepFinishedWork({ persisted: async () => false, persist: async () => true })).toBe(true);
    expect(await keepFinishedWork({ persisted: async () => false, persist: async () => { throw new Error("denied"); } })).toBe(false);
    expect(await keepFinishedWork({ persisted: async () => { throw new Error("denied"); }, persist: async () => true })).toBe(false);

    expect(browserStorage()).toBeUndefined();
    expect(await anchorSavedWork()).toEqual(empty);
    Object.defineProperty(globalThis, "navigator", { configurable: true, value: {} });
    expect(browserStorage()).toBeUndefined();
    const area = { estimate: async () => ({ usage: 2048, quota: 4096 }), persisted: async () => false, persist: async () => true };
    Object.defineProperty(globalThis, "navigator", { configurable: true, value: { storage: area } });
    expect(browserStorage()).toBe(area);
    expect(await anchorSavedWork()).toEqual({ usageBytes: 2048, quotaBytes: 4096 });
    expect(await anchorSavedWork({})).toEqual(empty);
  });
});
