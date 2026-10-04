import "fake-indexeddb/auto";
import Dexie from "dexie";
import { describe, expect, it } from "vitest";
import { db } from "@/db";

const VERSION_FIVE = {
  userProfiles: "id, createdAt",
  gymProfiles: "id, isDefault, createdAt",
  programs: "id, gymProfileId, userProfileId, isActive, generatedAt",
  workoutSessions: "id, programId, workoutDayId, gymProfileId, startedAt, completedAt",
  personalRecords: "id, exerciseId, achievedAt",
  activeWorkout: "id",
  waterEntries: "id, timestamp",
  fastingSessions: "id, startedAt",
  preferences: "id",
  movementSessions: "id, startedAt",
  mindfulnessSessions: "id, startedAt",
  mealCheckins: "id, day",
  sleepPreferences: "id",
  windDownMarks: "id",
};

describe("dexie upgrade", () => {
  it("opens the current schema without dropping rows written at version 5", async () => {
    await db.delete();
    const legacy = new Dexie("GymFlowDB");
    legacy.version(5).stores(VERSION_FIVE);
    await legacy.open();
    await legacy.table("waterEntries").add({ id: "water", timestamp: 10, amountMl: 250 });
    await legacy.table("workoutSessions").add({
      id: "session",
      programId: "program",
      workoutDayId: "day",
      gymProfileId: "gym",
      startedAt: 10,
      completedAt: 20,
    });
    await legacy.table("fastingSessions").add({ id: "fast", startedAt: 10, plannedEndAt: 20, type: "16:8" });
    legacy.close();

    await db.open();
    expect(db.verno).toBe(13);
    expect(await db.routineTasks.count()).toBe(0);
    expect(await db.dailySummaries.count()).toBe(0);
    expect(await db.waterEntries.get("water")).toMatchObject({ amountMl: 250 });
    expect(await db.workoutSessions.get("session")).toMatchObject({ programId: "program" });
    expect(await db.fastingSessions.get("fast")).toMatchObject({ type: "16:8" });
    expect(await db.sleepCheckins.count()).toBe(0);
    expect(await db.movePreferences.count()).toBe(0);
    await db.delete();
  });

  it("keeps a saved companion setup when the schema opens", async () => {
    await db.delete();
    const prior = new Dexie("GymFlowDB");
    prior.version(8).stores({ companionPreferences: "id" });
    await prior.open();
    await prior.table("companionPreferences").put({
      id: "local",
      water: true,
      move: true,
      mind: false,
      meals: false,
      sleep: true,
      fast: false,
    });
    prior.close();
    await db.open();
    expect(await db.companionPreferences.get("local")).toMatchObject({
      water: true,
      move: true,
      mind: false,
      meals: false,
      sleep: true,
      fast: false,
    });
    await db.delete();
  });

  it("leaves a companion setup that was already changed", async () => {
    await db.delete();
    const prior = new Dexie("GymFlowDB");
    prior.version(8).stores({ companionPreferences: "id" });
    await prior.open();
    await prior.table("companionPreferences").put({
      id: "local",
      water: false,
      move: true,
      mind: false,
      meals: false,
      sleep: true,
      fast: false,
    });
    prior.close();
    await db.open();
    expect(await db.companionPreferences.get("local")).toMatchObject({ water: false, mind: false, meals: false, fast: false });
    await db.delete();
  });

  it("copies an older daily summary into one day record", async () => {
    await db.delete();
    const prior = new Dexie("GymFlowDB");
    prior.version(9).stores({ dailySummaries: "date" });
    await prior.open();
    await prior.table("dailySummaries").put({
      date: "2026-09-27",
      enabledCount: 2,
      completedCount: 1,
      water: "done",
      move: "open",
      mind: "off",
      meals: "off",
      sleep: "off",
      fast: "off",
    });
    prior.close();
    await db.open();
    expect(await db.days.get(20260927)).toEqual({ day: 20260927, enabledMask: 3, completedMask: 1 });
    await db.delete();
  });
});
