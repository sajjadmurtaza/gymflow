import { generateProgram } from "@/engines/generator";
import type { EquipmentId, GymProfile, Program, UserProfile, WorkoutSession } from "@/types";
import { db, type ActiveWorkoutRecord, type AppPreferences } from "@/db";
import { anchorSavedWork } from "@/services/durable";
import { clearPrivacyKey } from "@/services/privacy-lock";

export type { ActiveWorkoutRecord };

const EMPTY_PREFERENCES: AppPreferences = {
  id: "local",
  coachDismissed: false,
  adviceDay: "",
  adviceDismissedIds: [],
  adviceTimers: {},
};

export function adviceDay(now = new Date()): string {
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

async function preferences(): Promise<AppPreferences> {
  return (await db.preferences.get("local")) ?? EMPTY_PREFERENCES;
}

async function savePreferences(next: AppPreferences): Promise<AppPreferences> {
  await db.preferences.put(next);
  return next;
}

export async function loadProfile(): Promise<UserProfile | undefined> {
  return db.userProfiles.get("local-user");
}

export async function saveProfile(profile: UserProfile): Promise<UserProfile> {
  const saved = { ...profile, id: "local-user", updatedAt: new Date() };
  await db.userProfiles.put(saved);
  return saved;
}

export async function loadGym(): Promise<GymProfile | undefined> {
  return db.gymProfiles.get("main-gym");
}

export async function saveGym(gym: GymProfile): Promise<void> {
  await db.gymProfiles.put(gym);
}

export async function loadProgram(): Promise<Program | undefined> {
  return db.programs.get("active-program");
}

export async function saveProgram(program: Program): Promise<void> {
  await db.programs.put(program);
}

export async function loadHistory(): Promise<WorkoutSession[]> {
  return db.workoutSessions.filter((session) => session.completedAt != null).toArray();
}

/** Finished sessions from a local instant onward. Progress reads the visible window, not every year. */
export async function loadHistorySince(start: Date): Promise<WorkoutSession[]> {
  return db.workoutSessions.where("completedAt").aboveOrEqual(start).toArray();
}

export async function saveCompleted(session: WorkoutSession): Promise<void> {
  await db.workoutSessions.put(session);
  if (session.completedAt != null) await anchorSavedWork();
}

export async function loadActive(): Promise<ActiveWorkoutRecord | undefined> {
  return db.activeWorkout.get("current");
}

export async function saveActive(record: ActiveWorkoutRecord): Promise<void> {
  await db.activeWorkout.put(record);
}

export async function clearActive(): Promise<void> {
  await db.activeWorkout.delete("current");
}

const WEEKDAYS = [0, 2, 4, 5, 1, 3, 6];

export async function rebuildProgram(profile: UserProfile, equipment: EquipmentId[]): Promise<Program> {
  const now = new Date();
  const gym: GymProfile = {
    id: "main-gym",
    name: "Main Gym",
    availableEquipment: equipment,
    machineSetups: (await loadGym())?.machineSetups ?? [],
    isDefault: true,
    createdAt: (await loadGym())?.createdAt ?? now,
    updatedAt: now,
  };
  await saveGym(gym);
  const generated = generateProgram(profile, gym);
  generated.id = "active-program";
  generated.days.forEach((day, index) => {
    day.dayOfWeek = WEEKDAYS[index] ?? index;
  });
  await saveProgram(generated);
  return generated;
}

export async function loadCoachDismissed(): Promise<boolean> {
  return (await preferences()).coachDismissed;
}

export async function dismissCoach(): Promise<boolean> {
  const saved = await savePreferences({ ...(await preferences()), coachDismissed: true });
  return saved.coachDismissed;
}

export async function loadDismissedAdvice(now = new Date()): Promise<string[]> {
  const current = await preferences();
  if (current.adviceDay !== adviceDay(now)) return [];
  return current.adviceDismissedIds;
}

export async function dismissAdviceId(id: string, now = new Date()): Promise<string[]> {
  const current = await preferences();
  const day = adviceDay(now);
  const ids = new Set(current.adviceDay === day ? current.adviceDismissedIds : []);
  ids.add(id);
  const saved = await savePreferences({ ...current, adviceDay: day, adviceDismissedIds: [...ids] });
  return saved.adviceDismissedIds;
}

export async function adviceTimerStart(key: string, now = Date.now()): Promise<number> {
  const current = await preferences();
  const existing = current.adviceTimers[key];
  if (existing !== undefined) return existing;
  await savePreferences({ ...current, adviceTimers: { ...current.adviceTimers, [key]: now } });
  return now;
}

export async function resetApplication(): Promise<void> {
  clearPrivacyKey();
  await db.delete();
  await db.open();
}

export function mondayIndex(date = new Date()): number {
  const day = date.getDay();
  return day === 0 ? 6 : day - 1;
}
