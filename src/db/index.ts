import Dexie, { type Table } from "dexie";
import { encodeDay } from "@/services/daily-facts";
import { installVault } from "@/services/privacy-crypto";
import { watchSavedTables } from "@/services/saved";
import type {
  UserProfile,
  GymProfile,
  Program,
  WorkoutSession,
  PersonalRecord,
  RepRange,
} from "@/types";

export interface AppPreferences {
  id: "local";
  coachDismissed: boolean;
  adviceDay: string;
  adviceDismissedIds: string[];
  adviceTimers: Record<string, number>;
}

export interface ActiveWorkoutRecord {
  id: "current";
  exerciseIndex: number;
  restStartedAt: number | null;
  restDurationSeconds: number;
  draftWeightKg: number;
  draftReps: number;
  slots: {
    exerciseId: string;
    sets: number;
    repRange: RepRange;
    restSeconds: number;
    role?: "main" | "accessory";
    accessoryType?: "back" | "arms" | "core";
    reason?: "back" | "arms" | "core";
  }[];
  session: WorkoutSession;
  pausedAt?: number;
  totalPausedMs?: number;
  headline: "upper" | "lower" | "full" | "quick";
  programLabel: string;
  focusId: string;
}

export class GymFlowDB extends Dexie {
  userProfiles!: Table<UserProfile, string>;
  gymProfiles!: Table<GymProfile, string>;
  programs!: Table<Program, string>;
  workoutSessions!: Table<WorkoutSession, string>;
  personalRecords!: Table<PersonalRecord, string>;
  activeWorkout!: Table<ActiveWorkoutRecord, string>;
  waterEntries!: Table<import("@/services/lifestyle").WaterEntry, string>;
  fastingSessions!: Table<import("@/services/lifestyle").FastingSession, string>;
  preferences!: Table<AppPreferences, string>;
  movementSessions!: Table<import("@/services/lifestyle").MovementSession, string>;
  mindfulnessSessions!: Table<import("@/services/lifestyle").MindSession, string>;
  mealCheckins!: Table<import("@/services/lifestyle").MealCheckin, string>;
  azkarCheckins!: Table<import("@/services/lifestyle").AzkarCheckin, string>;
  sleepPreferences!: Table<import("@/services/lifestyle").SleepPreferences, string>;
  windDownMarks!: Table<{ id: string }, string>;
  sleepCheckins!: Table<import("@/services/lifestyle").SleepCheckin, string>;
  movePreferences!: Table<import("@/services/lifestyle").MovePreferences, string>;
  routineTasks!: Table<import("@/services/routine").RoutineTask, string>;
  routineCompletions!: Table<import("@/services/routine").RoutineCompletion, string>;
  routinePreferences!: Table<import("@/services/routine").RoutinePreferences, string>;
  companionPreferences!: Table<import("@/services/companion").CompanionPreferences, string>;
  dailySummaries!: Table<import("@/services/companion").DailySummary, string>;
  companionAggregate!: Table<import("@/services/companion").CompanionAggregate, string>;
  days!: Table<import("@/services/daily-facts").DailyFacts, number>;
  privacy!: Table<import("@/services/privacy-lock").PrivacyMeta, string>;
  weighIns!: Table<import("@/services/weigh").WeighIn, string>;
  customExercises!: Table<import("@/types").CustomExercise, string>;
  routineDays!: Table<import("@/services/routine").RoutineDay, string>;
  routineAggregate!: Table<import("@/services/routine").RoutineAggregate, string>;

  constructor() {
    super("GymFlowDB");

    this.version(1).stores({
      userProfiles: "id, createdAt",
      gymProfiles: "id, isDefault, createdAt",
      programs: "id, gymProfileId, userProfileId, isActive, generatedAt",
      workoutSessions:
        "id, programId, workoutDayId, gymProfileId, startedAt, completedAt",
      personalRecords: "id, exerciseId, achievedAt",
    });

    this.version(2).stores({
      activeWorkout: "id",
    });

    this.version(3).stores({
      waterEntries: "id, timestamp",
      fastingSessions: "id, startedAt",
    });

    this.version(4).stores({
      preferences: "id",
    });

    this.version(5).stores({
      movementSessions: "id, startedAt",
      mindfulnessSessions: "id, startedAt",
      mealCheckins: "id, day",
      sleepPreferences: "id",
      windDownMarks: "id",
    });

    this.version(6).stores({
      sleepCheckins: "id, date",
      movePreferences: "id",
    });

    this.version(7).stores({
      routineTasks: "id, createdAt",
      routineCompletions: "id, taskId, date",
      routinePreferences: "id",
    });

    this.version(8).stores({
      companionPreferences: "id",
      dailySummaries: "date",
      companionAggregate: "id",
      routineDays: "date",
      routineAggregate: "id",
    });

    this.version(9).stores({});

    this.version(10)
      .stores({ days: "day" })
      .upgrade(async (transaction) => {
        const previous = await transaction.table("dailySummaries").toArray();
        await transaction.table("days").bulkPut(previous.map((row) => encodeDay(row.date, row)));
      });

    this.version(11).stores({ privacy: "id" });

    this.version(12).stores({
      customExercises: "id, createdAt",
    });

    this.version(13).stores({
      azkarCheckins: "id, day",
    });

    this.version(14).stores({
      weighIns: "day",
    });
    installVault(this);
  }
}

export const db = new GymFlowDB();

// Derived summaries stay out of this list. A refresh that rewrites them would loop.
watchSavedTables([
  db.waterEntries,
  db.fastingSessions,
  db.movementSessions,
  db.mindfulnessSessions,
  db.mealCheckins,
  db.azkarCheckins,
  db.weighIns,
  db.sleepCheckins,
  db.workoutSessions,
  db.activeWorkout,
  db.routineCompletions,
  db.companionPreferences,
  db.movePreferences,
]);

// ─── Helpers ─────────────────────────────────────────────────────────────────

export async function getActiveProgram(): Promise<Program | undefined> {
  return db.programs.filter((p) => p.isActive).first();
}

export async function getLastSessionForDay(
  programId: string,
  workoutDayId: string
): Promise<WorkoutSession | undefined> {
  return db.workoutSessions
    .where("programId")
    .equals(programId)
    .filter((s) => s.workoutDayId === workoutDayId && s.completedAt != null)
    .last();
}

export async function getPersonalBest(
  exerciseId: string
): Promise<PersonalRecord | undefined> {
  const records = await db.personalRecords
    .where("exerciseId")
    .equals(exerciseId)
    .toArray();
  return records.sort((a, b) => b.weightKg - a.weightKg)[0];
}

export async function getDefaultGymProfile(): Promise<GymProfile | undefined> {
  return db.gymProfiles.filter((g) => g.isDefault).first();
}

export async function saveSession(session: WorkoutSession): Promise<void> {
  await db.workoutSessions.put(session);
}
