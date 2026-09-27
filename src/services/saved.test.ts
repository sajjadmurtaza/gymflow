import "fake-indexeddb/auto";
import { afterEach, describe, expect, it } from "vitest";
import { addWater } from "@/services/lifestyle";
import { notifySaved, onSaved, watchSavedTables } from "@/services/saved";

afterEach(() => {
  Reflect.deleteProperty(globalThis, "window");
});

describe("saved records", () => {
  it("stays quiet where there is no window", () => {
    notifySaved();
    const stop = onSaved(() => undefined);
    stop();
  });

  it("tells listeners once after the write", async () => {
    let seen = 0;
    const listeners = new Set<() => void>();
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: {
        addEventListener(_type: string, listener: () => void) {
          listeners.add(listener);
        },
        removeEventListener(_type: string, listener: () => void) {
          listeners.delete(listener);
        },
        dispatchEvent() {
          for (const listener of listeners) listener();
          return true;
        },
      },
    });
    const stop = onSaved(() => {
      seen += 1;
    });
    notifySaved();
    notifySaved();
    await new Promise<void>((resolve) => {
      queueMicrotask(() => resolve());
    });
    expect(seen).toBe(1);
    stop();
    notifySaved();
    await new Promise<void>((resolve) => {
      queueMicrotask(() => resolve());
    });
    expect(seen).toBe(1);
  });

  it("announces a commit from each watched table", () => {
    const names: string[] = [];
    const host: { onsuccess?: () => void } = {};
    watchSavedTables([
      {
        hook(name, subscriber) {
          names.push(name);
          subscriber.call(host);
        },
      },
    ]);
    expect(names).toEqual(["creating", "updating", "deleting"]);
    host.onsuccess?.();
  });

  it("lets an open screen reread after an amount is saved", async () => {
    const listeners = new Set<() => void>();
    let seen = 0;
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: {
        addEventListener(_type: string, listener: () => void) {
          listeners.add(listener);
        },
        removeEventListener(_type: string, listener: () => void) {
          listeners.delete(listener);
        },
        dispatchEvent() {
          for (const listener of listeners) listener();
          return true;
        },
      },
    });
    const stop = onSaved(() => {
      seen += 1;
    });
    await addWater(250, Date.now());
    await new Promise<void>((resolve) => {
      queueMicrotask(() => resolve());
    });
    expect(seen).toBe(1);
    stop();
  });
});
