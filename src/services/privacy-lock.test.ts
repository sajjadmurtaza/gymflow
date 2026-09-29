import "fake-indexeddb/auto";
import { afterEach, describe, expect, it } from "vitest";
import { db } from "@/db";
import { encryptPrivacy, privacyKey, privacyRowCursor } from "@/services/privacy-crypto";
import { clearPrivacyKey, enablePrivacyLock, privacyStatus, unlockPrivacyLock } from "@/services/privacy-lock";
import { resetApplication } from "@/services/storage";

const passphrase = "purple-harbor-train";

afterEach(async () => {
  clearPrivacyKey();
  await db.delete();
});

describe("privacy lock", () => {
  it("encrypts user rows and keeps the key out of the database", async () => {
    await db.delete();
    await db.open();
    expect(await privacyStatus()).toBe("off");
    expect(await enablePrivacyLock("1234")).toBe("pin");
    expect(await enablePrivacyLock("short-pass")).toBe("short");
    expect(await db.privacy.get("local")).toBeUndefined();
    expect(await unlockPrivacyLock(passphrase)).toBe(true);
    await expect(enablePrivacyLock(passphrase, async () => { throw new Error("full"); })).rejects.toThrow("full");
    expect(privacyKey()).toBeNull();

    const createdAt = new Date("2026-09-27T00:00:00.000Z");
    await db.userProfiles.put({
      id: "bad",
      vault: { version: 2, iv: "nope", payload: "nope" },
      createdAt,
    } as never);
    await db.userProfiles.put({
      id: "odd",
      vault: { version: 1, iv: "nope", payload: "nope" },
      createdAt,
    } as never);
    await db.userProfiles.put({ id: "local-user", name: "secret-weight-marker", createdAt } as never);
    await db.routineTasks.put({
      id: "task",
      title: "Take medicine at dawn please",
      repeat: "daily",
      days: [],
      timeOfDay: "morning",
      enabled: true,
      createdAt: 10,
    });
    await db.days.bulkPut([
      { day: 20260926, enabledMask: 1, completedMask: 0 },
      { day: 20260927, enabledMask: 3, completedMask: 1 },
    ]);

    expect(await enablePrivacyLock(passphrase)).toBe("ok");
    expect(await enablePrivacyLock(passphrase)).toBe("on");
    expect(privacyKey()?.extractable).toBe(false);
    const saved = await db.userProfiles.get("local-user");
    expect(saved?.name).toBe("secret-weight-marker");
    expect(saved?.createdAt).toEqual(createdAt);
    expect(await db.days.orderBy("day").keys()).toEqual([20260926, 20260927]);
    expect(await db.days.orderBy("day").primaryKeys()).toEqual([20260926, 20260927]);
    expect((await db.days.offset(1).limit(1).toArray())[0]?.day).toBe(20260927);
    expect((await db.days.orderBy("day").reverse().toArray()).map((row) => row.day)).toEqual([20260927, 20260926]);
    expect(await db.days.where("day").above(20990000).toArray()).toEqual([]);
    expect(await db.days.bulkGet([20260926, 20260927])).toEqual([
      { day: 20260926, enabledMask: 1, completedMask: 0 },
      { day: 20260927, enabledMask: 3, completedMask: 1 },
    ]);
    expect(await db.days.orderBy("day").toArray()).toEqual([
      { day: 20260926, enabledMask: 1, completedMask: 0 },
      { day: 20260927, enabledMask: 3, completedMask: 1 },
    ]);
    const task = await db.routineTasks.get("task");
    expect(task?.title).toBe("Take medicine at dawn please");
    const routine = await readRaw("routineTasks", "task");
    expect(Object.keys(routine ?? {})).not.toContain("title");
    expect(JSON.stringify(routine)).not.toContain("Take medicine at dawn please");
    await db.routineTasks.delete("task");
    expect(await db.routineTasks.get("task")).toBeUndefined();

    const raw = await readRaw("userProfiles", "local-user");
    expect(Object.keys(raw ?? {})).not.toContain("name");
    expect(JSON.stringify(raw)).not.toContain("secret-weight-marker");
    expect(JSON.stringify(await db.privacy.get("local"))).not.toContain(passphrase);

    const shell = await readRaw("userProfiles", "local-user");
    await db.userProfiles.put(shell as never);
    expect((await db.userProfiles.get("local-user"))?.name).toBe("secret-weight-marker");
    await db.userProfiles.bulkPut([
      shell as never,
      { id: "plain-extra", name: "second-marker", createdAt } as never,
    ]);
    expect((await db.userProfiles.get("plain-extra"))?.name).toBe("second-marker");

    clearPrivacyKey();
    expect(await privacyStatus()).toBe("locked");
    await expect(db.userProfiles.get("local-user")).rejects.toThrow("GymFlow privacy lock is locked");
    expect(await unlockPrivacyLock("wrong-passphrase-1")).toBe(false);
    expect(privacyKey()).toBeNull();
    expect(await unlockPrivacyLock(passphrase)).toBe(true);
    expect(await privacyStatus()).toBe("open");

    const meta = await db.privacy.get("local");
    const key = privacyKey();
    if (!meta || !key) throw new Error("missing lock");
    const other = await encryptPrivacy(key, "not-the-verifier");
    await db.privacy.put({ ...meta, iv: other.iv, checkValue: other.payload });
    expect(await unlockPrivacyLock(passphrase)).toBe(false);
    expect(await privacyStatus()).toBe("locked");
    await db.privacy.put({ ...meta, iv: crypto.getRandomValues(new Uint8Array(12)) });
    expect(await privacyStatus()).toBe("locked");
    await db.privacy.put(meta);
    expect(await unlockPrivacyLock("still-wrong-passphrase")).toBe(false);
    expect(await privacyStatus()).toBe("open");

    await resetApplication();
    expect(await privacyStatus()).toBe("off");
    expect(privacyKey()).toBeNull();
    await db.delete();
  }, 30_000);

  it("steps through a result page", async () => {
    const page = privacyRowCursor([{ id: "a" }, { id: "b" }, { id: "c" }], {} as never, "id", (row) => (row as { id: string }).id);
    const seen: string[] = [];
    await page.start(() => {
      seen.push(`${String(page.key)}:${String(page.primaryKey)}`);
      if (seen.length === 1) page.advance(2);
      else page.continuePrimaryKey(page.key, page.primaryKey);
    });
    expect(page.done).toBe(true);
    expect(seen).toEqual(["a:a", "c:c"]);
    expect(await page.next()).toBe(page);

    const keyOnly = privacyRowCursor([20260927], {} as never, undefined, (row) => row);
    await keyOnly.start(() => {
      expect(keyOnly.primaryKey).toBe(20260927);
      keyOnly.stop();
      keyOnly.continue();
      keyOnly.advance(0);
    });

    const failing = privacyRowCursor([{ id: "a" }], {} as never, "id", (row) => (row as { id: string }).id);
    await expect(
      failing.start(() => {
        failing.fail(new Error("closed"));
      }),
    ).rejects.toThrow("closed");
  });

  it("unlocks an older lock that stored the check under verifier", async () => {
    await db.delete();
    await db.open();
    expect(await enablePrivacyLock(passphrase)).toBe("ok");
    const meta = await db.privacy.get("local");
    if (!meta?.checkValue) throw new Error("missing check");
    await db.privacy.put({ ...meta, checkValue: undefined, verifier: meta.checkValue } as never);
    clearPrivacyKey();
    expect(await unlockPrivacyLock(passphrase)).toBe(true);
    expect(await privacyStatus()).toBe("open");
  });
});

function readRaw(store: string, key: string): Promise<Record<string, unknown> | undefined> {
  const idb = db.backendDB();
  return new Promise((resolve, reject) => {
    const tx = idb.transaction(store, "readonly");
    const request = tx.objectStore(store).get(key);
    request.onsuccess = () => resolve(request.result as Record<string, unknown> | undefined);
    request.onerror = () => reject(request.error);
  });
}
