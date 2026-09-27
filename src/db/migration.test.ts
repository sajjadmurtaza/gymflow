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
  it("opens version 6 without dropping rows written at version 5", async () => {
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
    expect(db.verno).toBe(6);
    expect(await db.waterEntries.get("water")).toMatchObject({ amountMl: 250 });
    expect(await db.workoutSessions.get("session")).toMatchObject({ programId: "program" });
    expect(await db.fastingSessions.get("fast")).toMatchObject({ type: "16:8" });
    expect(await db.sleepCheckins.count()).toBe(0);
    expect(await db.movePreferences.count()).toBe(0);
    await db.delete();
  });
});
