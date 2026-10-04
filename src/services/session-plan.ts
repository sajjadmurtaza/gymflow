import { CATALOG_VERSION, EXERCISES, gearCovers, getExercise, needsGear } from "@/data/exercises/catalog";
import type { ActiveWorkoutRecord } from "@/db";
import { freeWeightRepeatsMachine, repRangeFor } from "@/engines/generator";
import { DEFAULT_WORKING_SETS, WORKOUT_LIMITS } from "@/engines/load-rules";
import type { EquipmentId, Exercise, ExperienceLevel, Goal, MuscleId, Program, WorkoutDay, WorkoutExercise, WorkoutSession } from "@/types";
import { starterWeightKg, snapToStep } from "./timing";

const ARM_OR_CORE = new Set<MuscleId>(["biceps", "triceps", "forearms", "abs"]);

/** A curl on a back day is an add-on. The same curl on an arm day is the work. */
export function slotRole(day: WorkoutDay, slot: Pick<WorkoutExercise, "exerciseId" | "role">): "main" | "accessory" {
  if (slot.role) return slot.role;
  const exercise = getExercise(slot.exerciseId);
  if (!exercise) return "main";
  const mains = day.targetMuscles.filter((muscle) => !ARM_OR_CORE.has(muscle));
  const coversMain = exercise.primaryMuscles.some((muscle) => mains.includes(muscle));
  if (coversMain) return "main";
  if (mains.length === 0) return "main";
  if (exercise.movementPattern === "core" || exercise.primaryMuscles.every((muscle) => ARM_OR_CORE.has(muscle))) return "accessory";
  return "main";
}

export function accessoryBand(day: WorkoutDay, slot: Pick<WorkoutExercise, "exerciseId" | "role">): "main" | "back" | "arm" | "core" {
  if (slotRole(day, slot) === "main") return "main";
  const exercise = getExercise(slot.exerciseId);
  if (!exercise) return "arm";
  if (exercise.movementPattern === "core" || exercise.primaryMuscles.includes("abs")) return "core";
  if (exercise.primaryMuscles.some((muscle) => muscle === "biceps" || muscle === "triceps" || muscle === "forearms")) return "arm";
  return "back";
}

export function previousPerformance(
  history: WorkoutSession[],
  exerciseId: string,
): { at: Date; sets: { weightKg: number; reps: number }[] } | null {
  const ordered = [...history].sort(
    (a, b) => new Date(b.completedAt ?? b.startedAt).getTime() - new Date(a.completedAt ?? a.startedAt).getTime(),
  );
  for (const session of ordered) {
    const log = session.exercises.find((item) => item.performedExerciseId === exerciseId && item.sets.length > 0);
    if (!log) continue;
    return {
      at: new Date(session.completedAt ?? session.startedAt),
      sets: log.sets.map((set) => ({ weightKg: set.weightKg, reps: set.reps })),
    };
  }
  return null;
}

/** The last completed set for this exercise, from the newest finished workout. */
export function getLastExerciseSession(history: WorkoutSession[], exerciseId: string) {
  return previousPerformance(history, exerciseId);
}

export function getLastPerformedAt(history: WorkoutSession[], exerciseId: string): Date | null {
  return getLastExerciseSession(history, exerciseId)?.at ?? null;
}

export function getPreviousSet(history: WorkoutSession[], exerciseId: string, setIndex: number) {
  return getLastExerciseSession(history, exerciseId)?.sets[setIndex] ?? null;
}

export function getBestSet(history: WorkoutSession[], exerciseId: string): { weightKg: number; reps: number } | null {
  let best: { weightKg: number; reps: number } | null = null;
  for (const session of history) {
    const log = session.exercises.find((item) => item.performedExerciseId === exerciseId);
    for (const set of log?.sets ?? []) {
      if (!best || set.weightKg > best.weightKg) best = { weightKg: set.weightKg, reps: set.reps };
    }
  }
  return best;
}

/** Hevy live PR: this session’s heaviest set beats every earlier session. */
export function sessionPrs(
  session: WorkoutSession,
  history: WorkoutSession[],
): { id: string; weightKg: number; reps: number }[] {
  const prior = history.filter((row) => row.id !== session.id);
  const hits: { id: string; weightKg: number; reps: number }[] = [];
  for (const log of session.exercises) {
    const id = log.performedExerciseId || log.exerciseId;
    const best = getBestSet(prior, id);
    let win: { weightKg: number; reps: number } | null = null;
    for (const set of log.sets) {
      if (!(set.weightKg > 0)) continue;
      if (best && set.weightKg <= best.weightKg) continue;
      if (!win || set.weightKg > win.weightKg) win = { weightKg: set.weightKg, reps: set.reps };
    }
    if (win) hits.push({ id, ...win });
  }
  return hits;
}

export function previousLoad(history: WorkoutSession[], exerciseId: string): { weightKg: number; reps: number } | null {
  const ordered = [...history].sort(
    (a, b) => new Date(b.completedAt ?? b.startedAt).getTime() - new Date(a.completedAt ?? a.startedAt).getTime(),
  );
  for (const session of ordered) {
    const set = session.exercises.find((item) => item.performedExerciseId === exerciseId && item.sets.length > 0)?.sets.at(-1);
    if (set) return { weightKg: set.weightKg, reps: set.reps };
  }
  return null;
}

/** Saved plans keep their exercises. Working sets are 4, and reps stay on the goal's range. */
export function withDefaultPrescription(program: Program): Program {
  const goal = program.goal ?? "muscle_gain";
  let changed = false;
  const days = program.days.map((day) => ({
    ...day,
    exercises: day.exercises.map((slot) => {
      const exercise = getExercise(slot.exerciseId);
      const repRange = exercise ? repRangeFor(goal, exercise) : slot.repRange;
      if (slot.sets === DEFAULT_WORKING_SETS && slot.repRange.min === repRange.min && slot.repRange.max === repRange.max) return slot;
      changed = true;
      return { ...slot, sets: DEFAULT_WORKING_SETS, repRange };
    }),
  }));
  return changed ? { ...program, days } : program;
}

/** A broken or empty rep count opens at 4. A number the person already chose stays. */
export function usableReps(value: number | undefined): number {
  const fallback = 4;
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  const whole = Math.round(value);
  if (whole < WORKOUT_LIMITS.reps.min || whole > WORKOUT_LIMITS.reps.max) return fallback;
  return whole;
}

/** An open workout picks up 4 working sets. A rep count the person already typed stays. */
export function alignOpenWorkout(record: ActiveWorkoutRecord, goal: Goal = "muscle_gain"): ActiveWorkoutRecord {
  if (record.slots.length === 0) return record;
  let changed = false;
  const slots = record.slots.map((slot, index) => {
    const done = record.session.exercises[index]?.sets.length ?? 0;
    const sets = Math.max(done, DEFAULT_WORKING_SETS);
    const exercise = getExercise(slot.exerciseId);
    const repRange = exercise ? repRangeFor(goal, exercise) : slot.repRange;
    if (slot.sets === sets && slot.repRange.min === repRange.min && slot.repRange.max === repRange.max) return slot;
    changed = true;
    return { ...slot, sets, repRange };
  });
  const index = Math.min(record.exerciseIndex, slots.length - 1);
  const before = record.slots[index]!;
  const done = record.session.exercises[index]?.sets.length ?? 0;
  const nextRange = slots[index]!.repRange;
  const kept = done === 0 && record.draftReps === before.repRange.min ? nextRange.min : record.draftReps;
  const draftReps = usableReps(kept);
  const performed = record.session.exercises[index]?.performedExerciseId ?? before.exerciseId;
  const draftWeightKg = done === 0 ? snapToStep(performed, record.draftWeightKg) : record.draftWeightKg;
  if (!changed && draftReps === record.draftReps && draftWeightKg === record.draftWeightKg) return record;
  return { ...record, slots, draftReps, draftWeightKg };
}

/** Clear this session's logged sets and open the first exercise. Earlier finished workouts stay. */
export function restartWorkout(record: ActiveWorkoutRecord): ActiveWorkoutRecord {
  const first = record.slots[0];
  if (!first) return record;
  const firstId = record.session.exercises[0]?.performedExerciseId ?? first.exerciseId;
  return {
    ...record,
    exerciseIndex: 0,
    restStartedAt: null,
    pausedAt: undefined,
    totalPausedMs: 0,
    restDurationSeconds: first.restSeconds,
    draftWeightKg: starterWeightKg(firstId),
    draftReps: first.repRange.min,
    session: {
      ...record.session,
      startedAt: new Date(),
      completedAt: undefined,
      pausedMs: 0,
      exercises: record.session.exercises.map((item) => ({ ...item, sets: [] })),
    },
  };
}

/** Keep a number the user already changed. Otherwise start from the last completed set. */
export function seedOpenLoad(record: ActiveWorkoutRecord, history: WorkoutSession[]): ActiveWorkoutRecord {
  if (record.slots.length === 0) return record;
  const index = Math.min(record.exerciseIndex, record.slots.length - 1);
  const slot = record.slots[index]!;
  const log = record.session.exercises[index];
  if ((log?.sets.length ?? 0) > 0) return record;
  const id = log?.performedExerciseId ?? slot.exerciseId;
  const previous = previousLoad(history, id);
  if (!previous) return record;
  if (record.draftWeightKg !== starterWeightKg(id) || record.draftReps !== slot.repRange.min) return record;
  return { ...record, draftWeightKg: previous.weightKg, draftReps: usableReps(previous.reps) };
}

const FOCUS: Record<string, MuscleId[]> = {
  chest: ["chest", "upper_chest", "lower_chest"],
  back: ["lats", "upper_back", "traps"],
  shoulders: ["front_delts", "side_delts", "rear_delts"],
  arms: ["biceps", "triceps"],
  legs: ["quads", "hamstrings", "glutes", "calves"],
  full: ["chest", "lats", "quads", "side_delts"],
};

const FOCUS_MACHINES: Record<string, EquipmentId[]> = {
  chest: ["chest_press_machine", "pec_deck", "cable_station", "smith_machine", "barbell", "bench"],
  back: ["lat_pulldown", "seated_row", "pull_up_bar", "cable_station", "barbell"],
  shoulders: ["shoulder_press_machine", "dumbbell", "cable_station"],
  arms: ["cable_station", "preacher_curl", "dumbbell", "barbell", "dip_bar"],
  legs: ["leg_press", "hack_squat", "leg_extension", "leg_curl", "smith_machine", "barbell"],
  full: ["chest_press_machine", "lat_pulldown", "leg_press", "seated_row", "dumbbell", "barbell", "bench"],
};

export function machinesForFocus(focus: string): EquipmentId[] {
  return FOCUS_MACHINES[focus] ?? [];
}

const WEEKDAY_SLUGS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"] as const;

export function workoutPathForDay(dayOfWeek: number): string {
  const slug = WEEKDAY_SLUGS[dayOfWeek];
  return slug ? `/workout/${slug}` : "/workout";
}

export function workoutPathForFocus(focus: string): string {
  return `/workout/${focus}`;
}

export function readWorkoutSlug(slug: string | null): { focus: string | null; weekday: number | null; known: boolean } {
  if (!slug) return { focus: null, weekday: null, known: true };
  const weekday = WEEKDAY_SLUGS.indexOf(slug as (typeof WEEKDAY_SLUGS)[number]);
  if (weekday >= 0) return { focus: null, weekday, known: true };
  if (slug === "recovery" || slug in FOCUS) return { focus: slug, weekday: null, known: true };
  return { focus: null, weekday: null, known: false };
}

/** A started session stays as it is. A new catalog or gym applies to the next plan. */
export function nextPlanAction(sessionInProgress: boolean, planFits: boolean): "keep-session" | "keep-plan" | "regenerate" {
  if (sessionInProgress) return "keep-session";
  if (planFits) return "keep-plan";
  return "regenerate";
}

export function programFits(
  program: Program,
  equipment: EquipmentId[],
  goal: Goal = "muscle_gain",
  excluded: string[] = [],
  experience: ExperienceLevel = "beginner",
  extraIds: string[] = [],
): boolean {
  if ((program.goal ?? "muscle_gain") !== goal) return false;
  const equipmentKey = [...equipment].sort().join("|");
  const customKey = [...extraIds].sort().join("|");
  const snapshot = program.generationSnapshot;
  if (!snapshot || snapshot.catalogVersion !== CATALOG_VERSION) return false;
  if (snapshot.experience !== experience) return false;
  if ([...snapshot.equipmentIds].sort().join("|") !== equipmentKey) return false;
  if ([...snapshot.allowedCustomExerciseIds].sort().join("|") !== customKey) return false;
  const owned = new Set(equipment);
  const blocked = new Set(excluded);
  const daysFit = program.days.every((day) => {
    const exercises = day.exercises.map((slot) => EXERCISES.find((item) => item.id === slot.exerciseId));
    if (day.exercises.some((slot, index) => !exercises[index] && !extraIds.includes(slot.exerciseId))) return false;
    if (day.exercises.some((slot) => slot.sets < 2 || slot.sets > 5)) return false;
    const known = exercises.filter((exercise): exercise is Exercise => exercise !== undefined);
    if (freeWeightRepeatsMachine(known)) return false;
    return known.every(
      (exercise) =>
        gearCovers(needsGear(exercise), [...owned]) &&
        exercise.primaryMuscles.some((muscle) => day.targetMuscles.includes(muscle)),
    );
  });
  if (!daysFit) return false;
  const hasWork = program.days.some((day) => day.exercises.length > 0);
  const canTrain = (muscle: "abs" | "biceps") =>
    EXERCISES.some(
      (exercise) =>
        exercise.primaryMuscles.includes(muscle) &&
        !blocked.has(exercise.id) &&
        gearCovers(needsGear(exercise), [...owned]),
    );
  const trains = (muscle: "abs" | "biceps") =>
    program.days.some((day) =>
      day.exercises.some((slot) => EXERCISES.find((item) => item.id === slot.exerciseId)?.primaryMuscles.includes(muscle)),
    );
  if (hasWork && canTrain("abs") && !trains("abs")) return false;
  return !hasWork || !canTrain("biceps") || trains("biceps");
}

function preferredIndex(equipment: EquipmentId[], preferred: EquipmentId[]): number {
  const ranks = equipment.map((item) => preferred.indexOf(item)).filter((index) => index >= 0);
  return Math.min(...ranks);
}

export function localizePlanName(
  name: string,
  words: { upper: string; lower: string; full: string; push: string; pull: string; legs: string },
): string {
  return name
    .replaceAll("Upper", words.upper)
    .replaceAll("Lower", words.lower)
    .replaceAll("Full Body", words.full)
    .replaceAll("Push", words.push)
    .replaceAll("Pull", words.pull)
    .replaceAll("Legs", words.legs);
}

export function headlineFor(name: string): ActiveWorkoutRecord["headline"] {
  if (/lower|leg|hinge|squat/i.test(name)) return "lower";
  if (/full/i.test(name)) return "full";
  return "upper";
}

function blankSession(gymId: string, dayId: string): WorkoutSession {
  return {
    id: crypto.randomUUID(),
    programId: "active-program",
    workoutDayId: dayId,
    gymProfileId: gymId,
    startedAt: new Date(),
    exercises: [],
  };
}

export function activeFromDay(day: WorkoutDay, gymId: string, programId: string): ActiveWorkoutRecord {
  const session = blankSession(gymId, day.id);
  session.programId = programId;
  session.exercises = day.exercises.map((slot) => ({
    exerciseId: slot.exerciseId,
    performedExerciseId: slot.exerciseId,
    wasSwapped: false,
    sets: [],
  }));
  const first = day.exercises[0];
  return {
    id: "current",
    exerciseIndex: 0,
    restStartedAt: null,
    restDurationSeconds: first?.restSeconds ?? 90,
    draftWeightKg: starterWeightKg(first?.exerciseId ?? ""),
    draftReps: first?.repRange.min ?? 8,
    slots: day.exercises.map((slot) => ({
      exerciseId: slot.exerciseId,
      sets: slot.sets,
      repRange: slot.repRange,
      restSeconds: slot.restSeconds,
      role: slot.role,
      accessoryType: slot.accessoryType,
      reason: slot.reason,
    })),
    session,
    headline: headlineFor(day.name),
    programLabel: day.name,
    focusId: "",
  };
}

export function chooseSession(options: {
  focus: string | null;
  dayId: string | null;
  weekday?: number | null;
  active: ActiveWorkoutRecord | undefined;
  days: WorkoutDay[];
  programId: string;
  equipment: EquipmentId[];
  gymId: string;
}): ActiveWorkoutRecord | null {
  const { focus, dayId, weekday = null, active, days, programId, equipment, gymId } = options;
  if (dayId) {
    const day = days.find((item) => item.id === dayId);
    if (active?.session.workoutDayId === dayId) return day ? followDay(active, day, gymId, programId) : active;
    if (day) return activeFromDay(day, gymId, programId);
  }
  if (weekday !== null) {
    const day = days.find((item) => item.dayOfWeek === weekday);
    if (!day) return null;
    if (active?.session.workoutDayId === day.id) return followDay(active, day, gymId, programId);
    return activeFromDay(day, gymId, programId);
  }
  if (focus === "recovery") {
    const built = activeFromRecovery(equipment, gymId);
    return built && active?.focusId === "recovery" ? active : built;
  }
  if (focus) {
    const built = activeFromFocus(focus, equipment, gymId);
    const same =
      built &&
      active?.focusId === focus &&
      active.slots.map((slot) => slot.exerciseId).join() === built.slots.map((slot) => slot.exerciseId).join();
    return same ? active : built;
  }
  if (!active) return null;
  const openDay = days.find((item) => item.id === active.session.workoutDayId);
  return openDay ? followDay(active, openDay, gymId, programId) : active;
}

function followDay(active: ActiveWorkoutRecord, day: WorkoutDay, gymId: string, programId: string): ActiveWorkoutRecord {
  const planned = day.exercises.map((slot) => slot.exerciseId).join("\0");
  const current = active.slots.map((slot) => slot.exerciseId).join("\0");
  if (planned === current) return active;
  if (!active.session.exercises.some((log) => log.sets.length > 0)) return activeFromDay(day, gymId, programId);
  const next = activeFromDay(day, gymId, programId);
  const kept = new Map(active.session.exercises.map((log) => [log.exerciseId, log]));
  const exercises = next.session.exercises.map((log) => kept.get(log.exerciseId) ?? log);
  const openId = active.session.exercises[active.exerciseIndex]?.exerciseId;
  const stillHere = exercises.findIndex((log) => log.exerciseId === openId);
  return {
    ...next,
    exerciseIndex: stillHere >= 0 ? stillHere : Math.min(active.exerciseIndex, Math.max(exercises.length - 1, 0)),
    restStartedAt: active.restStartedAt,
    session: { ...next.session, id: active.session.id, startedAt: active.session.startedAt, exercises },
  };
}

const RECOVERY_EQUIPMENT = ["treadmill", "exercise_bike", "ab_crunch_machine", "back_extension"] as const;

export function recoveryExercises(equipment: EquipmentId[]) {
  const owned = new Set(equipment);
  return EXERCISES.filter(
    (exercise) =>
      exercise.equipment.every((item) => owned.has(item)) &&
      exercise.equipment.some((item) => (RECOVERY_EQUIPMENT as readonly string[]).includes(item)),
  ).sort(
    (a, b) =>
      preferredIndex(a.equipment, [...RECOVERY_EQUIPMENT]) - preferredIndex(b.equipment, [...RECOVERY_EQUIPMENT]),
  );
}

export function activeFromRecovery(equipment: EquipmentId[], gymId: string): ActiveWorkoutRecord | null {
  const matches = recoveryExercises(equipment);
  if (matches.length === 0) return null;
  const slots = matches.map((exercise) => {
    const timed = exercise.movementPattern === "cardio";
    return {
      exerciseId: exercise.id,
      sets: 4,
      repRange: exercise.repRanges.hypertrophy,
      restSeconds: timed ? 30 : 60,
    };
  });
  const session = blankSession(gymId, "quick-recovery");
  session.exercises = slots.map((slot) => ({
    exerciseId: slot.exerciseId,
    performedExerciseId: slot.exerciseId,
    wasSwapped: false,
    sets: [],
  }));
  return {
    id: "current",
    exerciseIndex: 0,
    restStartedAt: null,
    restDurationSeconds: 60,
    draftWeightKg: starterWeightKg(slots[0]!.exerciseId),
    draftReps: slots[0]!.repRange.min,
    slots,
    session,
    headline: "quick",
    programLabel: "recovery",
    focusId: "recovery",
  };
}

export function activeFromFocus(focus: string, equipment: EquipmentId[], gymId: string): ActiveWorkoutRecord | null {
  const muscles = FOCUS[focus];
  if (!muscles) return null;
  const owned = new Set(equipment);
  // Same keys as FOCUS. A focus without a machine list is a programming error, not a user path.
  const preferred = FOCUS_MACHINES[focus]!;
  const matches = EXERCISES.filter(
    (exercise) =>
      exercise.primaryMuscles.some((muscle) => muscles.includes(muscle)) &&
      exercise.equipment.every((item) => owned.has(item)) &&
      exercise.equipment.some((item) => preferred.includes(item)),
  )
    .sort((a, b) => preferredIndex(a.equipment, preferred) - preferredIndex(b.equipment, preferred))
    .slice(0, 4);
  if (matches.length === 0) return null;
  const slots = matches.map((exercise) => ({
    exerciseId: exercise.id,
    sets: 4,
    repRange: exercise.repRanges.hypertrophy,
    restSeconds: 90,
  }));
  const session = blankSession(gymId, `quick-${focus}`);
  session.exercises = slots.map((slot) => ({
    exerciseId: slot.exerciseId,
    performedExerciseId: slot.exerciseId,
    wasSwapped: false,
    sets: [],
  }));
  return {
    id: "current",
    exerciseIndex: 0,
    restStartedAt: null,
    restDurationSeconds: 90,
    draftWeightKg: starterWeightKg(slots[0]!.exerciseId),
    draftReps: slots[0]!.repRange.min,
    slots,
    session,
    headline: "quick",
    programLabel: focus,
    focusId: focus,
  };
}
