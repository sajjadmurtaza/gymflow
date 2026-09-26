import { generateProgram } from "@/engines/generator";
import type { EquipmentId, GymProfile, Program, UserProfile, WorkoutSession } from "@/types";
import { db, type ActiveWorkoutRecord } from "@/db";

export type { ActiveWorkoutRecord };

const APP_KEYS = ["gymflow-gym-equipment", "gymflow-coach-dismissed", "gymflow-analytics", "gymflow-advice"];

export async function loadProfile(): Promise<UserProfile | undefined> {
  return db.userProfiles.get("local-user");
}

export async function saveProfile(profile: UserProfile): Promise<void> {
  await db.userProfiles.put({ ...profile, id: "local-user", updatedAt: new Date() });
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

export async function saveCompleted(session: WorkoutSession): Promise<void> {
  await db.workoutSessions.put(session);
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

export async function resetApplication(): Promise<void> {
  await db.delete();
  await db.open();
  for (const key of APP_KEYS) localStorage.removeItem(key);
}

export function mondayIndex(date = new Date()): number {
  const day = date.getDay();
  return day === 0 ? 6 : day - 1;
}
