import { getExercise } from "@/data/exercises/catalog";
import { generateProgram } from "@/engines/generator";
import { loggedSetProblems } from "@/engines/load-rules";
import { alignOpenWorkout, withDefaultPrescription } from "@/services/session-plan";
import type { CustomExercise, EquipmentId, Exercise, GymProfile, MachineSetup, Program, UserProfile, WorkoutSession } from "@/types";
import { db, type ActiveWorkoutRecord, type AppPreferences } from "@/db";
import { anchorSavedWork } from "@/services/durable";
import { clearPrivacyKey } from "@/services/privacy-lock";

export type { ActiveWorkoutRecord };

/** Short notes such as a seat hole or a backrest pin. Longer text is not stored. */
export const STORED_NOTE_LIMIT = 40;
/** Optional faith note from the Muslim-name prompt. */
export const FAITH_NOTE_LIMIT = 80;
/** One setup per exercise. Extra rows are dropped so the gym profile stays small. */
export const MACHINE_SETUP_CAP = 80;

function clipNote(value: string | undefined): string | undefined {
  const next = value?.trim().slice(0, STORED_NOTE_LIMIT);
  return next ? next : undefined;
}

function clipMachineSetups(setups: MachineSetup[]): MachineSetup[] {
  const byExercise = new Map<string, MachineSetup>();
  for (const item of setups) {
    const seatPosition = clipNote(item.seatPosition);
    const backPadPosition = clipNote(item.backPadPosition);
    const handlePosition = clipNote(item.handlePosition);
    const notes = clipNote(item.notes);
    if (!seatPosition && !backPadPosition && !handlePosition && !notes) continue;
    byExercise.delete(item.exerciseId);
    byExercise.set(item.exerciseId, { ...item, seatPosition, backPadPosition, handlePosition, notes });
  }
  return [...byExercise.values()].slice(-MACHINE_SETUP_CAP);
}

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
  const saved = {
    ...profile,
    id: "local-user",
    name: profile.name.trim().slice(0, STORED_NOTE_LIMIT),
    muslimNote: profile.muslimNote?.trim().slice(0, FAITH_NOTE_LIMIT) || undefined,
    updatedAt: new Date(),
  };
  await db.userProfiles.put(saved);
  return saved;
}

export async function loadGyms(): Promise<GymProfile[]> {
  return db.gymProfiles.orderBy("createdAt").toArray();
}

export async function loadGym(): Promise<GymProfile | undefined> {
  const rows = await loadGyms();
  return rows.find((gym) => gym.isDefault) ?? rows[0];
}

export async function saveGym(gym: GymProfile): Promise<void> {
  if (gym.isDefault) {
    const rows = await loadGyms();
    await Promise.all(rows.filter((row) => row.id !== gym.id && row.isDefault).map((row) => db.gymProfiles.put({ ...row, isDefault: false })));
  }
  await db.gymProfiles.put({ ...gym, name: gym.name.trim().slice(0, STORED_NOTE_LIMIT), machineSetups: clipMachineSetups(gym.machineSetups) });
}

export async function allowedCustomIds(): Promise<string[]> {
  return (await loadCustomExercises()).filter(customReady).map((item) => item.id).sort();
}

export async function loadCustomExercises(): Promise<CustomExercise[]> {
  return db.customExercises.orderBy("createdAt").toArray();
}

export async function saveCustomExercise(exercise: CustomExercise): Promise<void> {
  await db.customExercises.put({ ...exercise, name: exercise.name.trim().slice(0, STORED_NOTE_LIMIT) });
}

export function customReady(item: CustomExercise): boolean {
  return Boolean(item.allowInPlans && item.movementPattern && item.primaryMuscles.length > 0 && item.equipment.length > 0);
}

function customToExercise(item: CustomExercise): Exercise | null {
  const pattern = item.movementPattern;
  if (!item.allowInPlans || pattern == null || item.primaryMuscles.length === 0 || item.equipment.length === 0) return null;
  const range = { min: 8, max: 12 };
  return {
    id: item.id,
    name: item.name,
    movementPattern: pattern,
    primaryMuscles: item.primaryMuscles,
    secondaryMuscles: [],
    equipment: item.equipment,
    difficulty: "beginner",
    jointDemand: "low",
    repRanges: { strength: range, hypertrophy: range, endurance: { min: 12, max: 20 } },
    alternatives: [],
    movementSimilarityGroup: pattern,
    formCues: ["Use the setup you saved for this machine"],
    muscleMap: Object.fromEntries(item.primaryMuscles.map((muscle) => [muscle, "primary"])),
    contentStatus: "draft",
    trackingType: item.trackingType,
  };
}

export async function loadProgram(): Promise<Program | undefined> {
  const stored = await db.programs.get("active-program");
  if (!stored) return undefined;
  const next = withDefaultPrescription(stored);
  if (next !== stored) await db.programs.put(next);
  return next;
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
  const customs = await loadCustomExercises();
  const problems = loggedSetProblems(session, (exerciseId) => {
    const known = getExercise(exerciseId);
    if (known) return { ...known, trackingType: known.trackingType };
    const custom = customs.find((item) => item.id === exerciseId);
    return custom ? customToExercise(custom) ?? undefined : undefined;
  });
  if (problems.length > 0) throw new Error("Workout set is outside GymFlow limits");
  await db.workoutSessions.put(session);
  if (session.completedAt != null) await anchorSavedWork();
}

export async function loadActive(): Promise<ActiveWorkoutRecord | undefined> {
  const stored = await db.activeWorkout.get("current");
  if (!stored) return undefined;
  const program = await db.programs.get("active-program");
  const next = alignOpenWorkout(stored, program?.goal ?? "muscle_gain");
  if (next !== stored) await db.activeWorkout.put(next);
  return next;
}

export async function saveActive(record: ActiveWorkoutRecord): Promise<void> {
  await db.activeWorkout.put(record);
}

export async function clearActive(): Promise<void> {
  await db.activeWorkout.delete("current");
}

/** Monday is 0. Five training days are Mon Push, Tue Pull, Wed Legs, Fri Upper, Sat Lower. */
export function weekdaysFor(dayCount: number): number[] {
  if (dayCount === 5) return [0, 1, 2, 4, 5];
  return [0, 2, 4, 5, 1, 3, 6].slice(0, Math.max(dayCount, 0));
}

export async function rebuildProgram(profile: UserProfile, equipment: EquipmentId[], gymId?: string): Promise<Program> {
  const now = new Date();
  const current = gymId ? await db.gymProfiles.get(gymId) : await loadGym();
  const gym: GymProfile = {
    id: current?.id ?? "main-gym",
    name: current?.name || "My Gym",
    availableEquipment: equipment,
    machineSetups: current?.machineSetups ?? [],
    isDefault: true,
    createdAt: current?.createdAt ?? now,
    updatedAt: now,
  };
  await saveGym(gym);
  const extras = (await loadCustomExercises()).map(customToExercise).filter((item): item is Exercise => item !== null);
  const generated = generateProgram(profile, gym, extras);
  generated.id = "active-program";
  const weekdays = weekdaysFor(profile.daysPerWeek);
  const weekdayNames = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"] as const;
  generated.schedule = {};
  generated.days.forEach((day, index) => {
    day.dayOfWeek = weekdays[index] ?? index;
    const name = weekdayNames[day.dayOfWeek];
    if (name) generated.schedule![name] = day.name.split(" ")[0]!.toLowerCase();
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
