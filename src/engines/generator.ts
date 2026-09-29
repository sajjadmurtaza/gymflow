import type {
  Exercise,
  Goal,
  ExperienceLevel,
  MuscleId,
  MovementPattern,
  Program,
  RepRange,
  SplitType,
  UserProfile,
  WorkoutDay,
  WorkoutExercise,
  GymProfile,
} from "@/types";
import { CATALOG_VERSION, getExercise, getExercisesByEquipment } from "@/data/exercises/catalog";
import { DEFAULT_WORKING_SETS, clampWorkingSets } from "@/engines/load-rules";

// ─── Split selection ──────────────────────────────────────────────────────────

export function warmUpSetsFor(demand: Exercise["jointDemand"]): number {
  return demand === "high" ? 2 : 1;
}

export function tallyMuscleSets(
  catalog: Exercise[],
  slots: { exerciseId: string; sets: number }[],
): Partial<Record<MuscleId, number>> {
  const weeklyVolume: Partial<Record<MuscleId, number>> = {};
  for (const slot of slots) {
    const exercise = catalog.find((item) => item.id === slot.exerciseId);
    if (!exercise) continue;
    for (const muscle of exercise.primaryMuscles) {
      weeklyVolume[muscle] = (weeklyVolume[muscle] ?? 0) + slot.sets;
    }
  }
  return weeklyVolume;
}

function selectSplitType(days: number, goal: Goal): SplitType {
  if (days === 1) return "full_body";
  if (days === 2) return "upper_lower";
  if (days === 3) {
    return goal === "strength" ? "full_body" : "push_pull_legs";
  }
  if (days === 4) return "upper_lower";
  if (days === 5) return "five_day";
  if (days >= 6) return "push_pull_legs";
  return "full_body";
}

// ─── Volume targets (sets/week per muscle group) ──────────────────────────────

// ─── Rep range selection ──────────────────────────────────────────────────────

function selectRepRange(goal: Goal, exercise: Exercise): RepRange {
  switch (goal) {
    case "strength":
      return exercise.repRanges.strength;
    case "muscle_gain":
      return exercise.repRanges.hypertrophy;
    case "fat_loss":
    case "endurance":
      return exercise.repRanges.endurance;
    default:
      return exercise.repRanges.hypertrophy;
  }
}

// ─── Exercise scoring ─────────────────────────────────────────────────────────

interface ScoredExercise {
  exercise: Exercise;
  score: number;
}

const DEDICATED_MACHINES = new Set([
  "chest_press_machine",
  "pec_deck",
  "lat_pulldown",
  "seated_row",
  "shoulder_press_machine",
  "leg_press",
  "hack_squat",
  "leg_extension",
  "leg_curl",
  "smith_machine",
  "cable_station",
  "preacher_curl",
]);

const RANK: Record<ExperienceLevel, number> = { beginner: 0, intermediate: 1, advanced: 2 };

/** Beginners skip high-risk and advanced lifts. One library, filtered. */
export function exerciseAllowed(exercise: Exercise, experience: ExperienceLevel): boolean {
  const minimum = exercise.requiresExperience ?? exercise.difficulty;
  if (RANK[experience] < RANK[minimum]) return false;
  const risk = exercise.techniqueRisk ?? (exercise.jointDemand === "high" ? "high" : "low");
  return !(experience === "beginner" && risk === "high");
}

function slotRoleFor(exercise: Exercise): "main" | "accessory" {
  if (exercise.movementPattern === "core" || exercise.movementPattern.startsWith("isolation")) return "accessory";
  return "main";
}

function accessoryFields(exercise: Exercise): Pick<WorkoutExercise, "role" | "accessoryType" | "reason"> {
  const role = slotRoleFor(exercise);
  if (role === "main") return { role: "main" };
  if (exercise.movementPattern === "core" || exercise.primaryMuscles.includes("abs")) {
    return { role, accessoryType: "core", reason: "core" };
  }
  if (exercise.primaryMuscles.some((muscle) => muscle === "biceps" || muscle === "triceps" || muscle === "forearms")) {
    return { role, accessoryType: "arms", reason: "arms" };
  }
  return { role, accessoryType: "back", reason: "back" };
}

function scoreExercise(
  exercise: Exercise,
  targetMuscles: MuscleId[],
  goal: Goal,
  experience: ExperienceLevel,
  excludedIds: Set<string>,
): number {
  if (excludedIds.has(exercise.id)) return 0;

  const primaryOverlap = exercise.primaryMuscles.filter((m) =>
    targetMuscles.includes(m)
  ).length;
  // The caller already required the movement pattern. This step is target compatibility.
  if (primaryOverlap === 0) return 0;

  let score = primaryOverlap * 30;

  // Experience match
  const difficultyMap: Record<string, number> = {
    beginner: 0,
    intermediate: 1,
    advanced: 2,
  };
  const expMap: Record<ExperienceLevel, number> = {
    beginner: 0,
    intermediate: 1,
    advanced: 2,
  };
  const diff = Math.abs(
    difficultyMap[exercise.difficulty]! - expMap[experience]!
  );
  score += (2 - diff) * 10;

  // Goal alignment
  if (goal === "strength" && exercise.repRanges.strength.min <= 5) score += 10;
  if (goal === "muscle_gain" && exercise.jointDemand !== "high") score += 5;
  if (goal === "fat_loss" && exercise.jointDemand === "low") score += 5;
  if ((goal === "fat_loss" || goal === "endurance") && exercise.movementPattern === "cardio") score += 20;

  // Prefer low joint demand for beginners
  if (experience === "beginner" && exercise.jointDemand === "low") score += 8;
  if (usesDedicatedMachine(exercise)) score += 40;

  return score;
}

function usesDedicatedMachine(exercise: Exercise): boolean {
  return exercise.equipment.some((item) => DEDICATED_MACHINES.has(item));
}

function repeatsAMachine(exercise: Exercise, covered: Set<MuscleId>): boolean {
  if (usesDedicatedMachine(exercise) || covered.size === 0 || exercise.primaryMuscles.length === 0) return false;
  return exercise.primaryMuscles.every((muscle) => covered.has(muscle));
}

export function freeWeightRepeatsMachine(exercises: Exercise[]): boolean {
  const covered = new Set<MuscleId>();
  for (const exercise of exercises) {
    if (!usesDedicatedMachine(exercise)) continue;
    for (const muscle of exercise.primaryMuscles) covered.add(muscle);
  }
  return exercises.some((exercise) => repeatsAMachine(exercise, covered));
}

// ─── Pattern requirements per split day ──────────────────────────────────────

type DayTemplate = {
  name: string;
  patterns: MovementPattern[];
  targetMuscles: MuscleId[];
};

const SPLIT_TEMPLATES: Record<SplitType, DayTemplate[]> = {
  full_body: [
    {
      name: "Full Body",
      patterns: ["squat", "horizontal_push", "vertical_pull", "hinge", "isolation_push", "isolation_pull"],
      targetMuscles: ["quads", "chest", "lats", "hamstrings", "triceps", "biceps"],
    },
  ],
  upper_lower: [
    {
      name: "Upper",
      patterns: ["horizontal_push", "horizontal_pull", "vertical_push", "vertical_pull", "isolation_push", "isolation_pull"],
      targetMuscles: ["chest", "upper_back", "side_delts", "lats", "triceps", "biceps"],
    },
    {
      name: "Lower",
      patterns: ["squat", "hinge", "lunge", "isolation_push", "isolation_pull"],
      targetMuscles: ["quads", "hamstrings", "glutes", "calves"],
    },
  ],
  five_day: [
    {
      name: "Push",
      patterns: ["horizontal_push", "vertical_push", "isolation_push"],
      targetMuscles: ["chest", "side_delts", "front_delts", "triceps"],
    },
    {
      name: "Pull",
      patterns: ["horizontal_pull", "vertical_pull", "isolation_pull"],
      targetMuscles: ["upper_back", "lats", "rear_delts", "biceps"],
    },
    {
      name: "Legs",
      patterns: ["squat", "hinge", "lunge", "isolation_push", "isolation_pull"],
      targetMuscles: ["quads", "hamstrings", "glutes", "calves"],
    },
    {
      name: "Upper",
      patterns: ["horizontal_push", "horizontal_pull", "vertical_push", "vertical_pull", "isolation_push", "isolation_pull"],
      targetMuscles: ["chest", "upper_back", "side_delts", "lats", "triceps", "biceps"],
    },
    {
      name: "Lower",
      patterns: ["squat", "hinge", "lunge", "isolation_push", "isolation_pull"],
      targetMuscles: ["quads", "hamstrings", "glutes", "calves"],
    },
  ],
  push_pull_legs: [
    {
      name: "Push",
      patterns: ["horizontal_push", "vertical_push", "isolation_push"],
      targetMuscles: ["chest", "side_delts", "front_delts", "triceps"],
    },
    {
      name: "Pull",
      patterns: ["horizontal_pull", "vertical_pull", "isolation_pull"],
      targetMuscles: ["upper_back", "lats", "rear_delts", "biceps"],
    },
    {
      name: "Legs",
      patterns: ["squat", "hinge", "lunge", "isolation_push", "isolation_pull"],
      targetMuscles: ["quads", "hamstrings", "glutes", "calves"],
    },
  ],
  push_pull: [
    {
      name: "Push",
      patterns: ["horizontal_push", "vertical_push", "isolation_push"],
      targetMuscles: ["chest", "side_delts", "front_delts", "triceps"],
    },
    {
      name: "Pull",
      patterns: ["horizontal_pull", "vertical_pull", "isolation_pull"],
      targetMuscles: ["upper_back", "lats", "rear_delts", "biceps"],
    },
  ],
  upper_lower_full: [
    {
      name: "Upper",
      patterns: ["horizontal_push", "horizontal_pull", "vertical_push", "vertical_pull"],
      targetMuscles: ["chest", "upper_back", "side_delts", "lats"],
    },
    {
      name: "Lower",
      patterns: ["squat", "hinge"],
      targetMuscles: ["quads", "hamstrings", "glutes"],
    },
    {
      name: "Full Body",
      patterns: ["squat", "horizontal_push", "vertical_pull", "hinge"],
      targetMuscles: ["quads", "chest", "lats", "hamstrings"],
    },
  ],
  body_part: [
    { name: "Chest", patterns: ["horizontal_push"], targetMuscles: ["chest", "upper_chest"] },
    { name: "Back", patterns: ["horizontal_pull", "vertical_pull"], targetMuscles: ["upper_back", "lats"] },
    { name: "Shoulders", patterns: ["vertical_push", "isolation_push"], targetMuscles: ["side_delts", "front_delts", "rear_delts"] },
    { name: "Arms", patterns: ["isolation_push", "isolation_pull"], targetMuscles: ["triceps", "biceps"] },
    { name: "Legs", patterns: ["squat", "hinge", "isolation_push", "isolation_pull"], targetMuscles: ["quads", "hamstrings", "glutes"] },
  ],
};

export function sessionMinutes(exercises: { sets: number; restSeconds: number }[]): number {
  return Math.round(exercises.reduce((total, exercise) => total + exercise.sets * (exercise.restSeconds / 60 + 0.75), 0));
}

function exerciseCountForSession(
  durationMinutes: number,
  experienceLevel: ExperienceLevel
): number {
  // Rough estimate: ~8–12 min per exercise (sets + rest)
  const baseCount = Math.floor(durationMinutes / 10);
  if (experienceLevel === "beginner") return Math.min(baseCount, 5);
  if (experienceLevel === "intermediate") return Math.min(baseCount, 7);
  return Math.min(baseCount, 9);
}

// ─── Build a single workout day ───────────────────────────────────────────────

function buildWorkoutDay(
  template: DayTemplate,
  availableExercises: Exercise[],
  goal: Goal,
  experience: ExperienceLevel,
  sessionDuration: number,
  excludedIds: Set<string>,
  dayIndex: number
): WorkoutDay {
  const dayTemplate =
    (goal === "fat_loss" || goal === "endurance") &&
    template.targetMuscles.some((muscle) => muscle === "quads" || muscle === "glutes")
      ? { ...template, patterns: [...template.patterns, "cardio" as const] }
      : template;
  const exerciseCount = exerciseCountForSession(sessionDuration, experience);
  const selected: WorkoutExercise[] = [];
  const selectedIds = new Set<string>();

  // Score and select exercises matching the template's movement patterns
  const patternSet = new Set(dayTemplate.patterns);
  const candidates = availableExercises.filter((e) =>
    patternSet.has(e.movementPattern)
  );

  // Sort by score descending
  const scored: ScoredExercise[] = candidates
    .map((exercise) => ({
      exercise,
      score: scoreExercise(
        exercise,
        dayTemplate.targetMuscles,
        goal,
        experience,
        excludedIds,
      ),
    }))
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score);

  // Pick top exercises, one per movement pattern where possible
  const coveredPatterns = new Set<MovementPattern>();
  const coveredByMachines = new Set<MuscleId>();
  const coveredVariants = new Set<string>();
  const sameVariant = (exercise: Exercise) => exercise.variantGroup != null && coveredVariants.has(exercise.variantGroup);
  const rememberVariant = (exercise: Exercise) => {
    if (exercise.variantGroup) coveredVariants.add(exercise.variantGroup);
  };

  for (const { exercise } of scored) {
    if (selected.length >= exerciseCount) break;
    if (repeatsAMachine(exercise, coveredByMachines)) continue;
    if (sameVariant(exercise)) continue;

    // Prefer variety across movement patterns
    const alreadyHasPattern = coveredPatterns.has(exercise.movementPattern);
    if (alreadyHasPattern && selected.length < exerciseCount - 1) {
      continue;
    }

    const repRange = selectRepRange(goal, exercise);
    const sets = workingSets(exercise);
    const rest = goal === "strength" ? 180 : goal === "fat_loss" || goal === "endurance" ? 60 : 90;

    selected.push({
      exerciseId: exercise.id,
      sets,
      repRange,
      restSeconds: rest,
      warmUpSets: warmUpSetsFor(exercise.jointDemand),
      order: selected.length + 1,
      ...accessoryFields(exercise),
    });

    selectedIds.add(exercise.id);
    rememberVariant(exercise);
    coveredPatterns.add(exercise.movementPattern);
    if (usesDedicatedMachine(exercise)) {
      for (const muscle of exercise.primaryMuscles) coveredByMachines.add(muscle);
    }
  }

  // Fill remaining slots if needed (relax pattern constraint)
  if (selected.length < exerciseCount) {
    for (const { exercise } of scored) {
      if (selected.length >= exerciseCount) break;
      if (selectedIds.has(exercise.id)) continue;
      if (repeatsAMachine(exercise, coveredByMachines)) continue;
      if (sameVariant(exercise)) continue;

      const repRange = selectRepRange(goal, exercise);
      selected.push({
        exerciseId: exercise.id,
        sets: workingSets(exercise),
        repRange,
        restSeconds: goal === "strength" ? 180 : goal === "fat_loss" || goal === "endurance" ? 60 : 90,
        warmUpSets: 1,
        ...accessoryFields(exercise),
        order: selected.length + 1,
      });
      selectedIds.add(exercise.id);
      rememberVariant(exercise);
      if (usesDedicatedMachine(exercise)) {
        for (const muscle of exercise.primaryMuscles) coveredByMachines.add(muscle);
      }
    }
  }

  const abs = chooseAbs(availableExercises, excludedIds);
  if (abs && !selectedIds.has(abs.id)) {
    selected.push(slotFor(goal, abs, selected.length + 1));
  }
  const needsBiceps =
    dayTemplate.targetMuscles.includes("biceps") &&
    !selected.some((item) => getExercise(item.exerciseId)?.primaryMuscles.includes("biceps"));
  const curl = needsBiceps ? chooseBiceps(availableExercises, excludedIds) : undefined;
  if (curl && !selectedIds.has(curl.id)) {
    selected.push(slotFor(goal, curl, selected.length + 1));
  }

  return {
    id: `day_${dayIndex}`,
    name: template.name,
    intent: dayTemplate.patterns.map((pattern) => ({
      role: pattern === "core" || pattern.startsWith("isolation") ? ("accessory" as const) : ("main" as const),
      movementPattern: pattern,
    })),
    exercises: selected,
    estimatedDurationMinutes: Math.round(sessionMinutes(selected)),
    targetMuscles: abs && !selectedIds.has(abs.id) ? [...dayTemplate.targetMuscles, "abs"] : dayTemplate.targetMuscles,
  };
}

function workingSets(exercise: Exercise): number {
  return clampWorkingSets(DEFAULT_WORKING_SETS, exercise.recommendedWorkingSets);
}

function slotFor(goal: Goal, exercise: Exercise, order: number): WorkoutExercise {
  return {
    exerciseId: exercise.id,
    sets: workingSets(exercise),
    repRange: selectRepRange(goal, exercise),
    restSeconds: goal === "strength" ? 180 : goal === "fat_loss" || goal === "endurance" ? 60 : 90,
    warmUpSets: 1,
    order,
    ...accessoryFields(exercise),
  };
}

function chooseAbs(available: Exercise[], excluded: Set<string>): Exercise | undefined {
  const options = available.filter(
    (exercise) => exercise.movementPattern === "core" && exercise.primaryMuscles.includes("abs") && !excluded.has(exercise.id),
  );
  return options.find((exercise) => exercise.id === "ab_crunch_machine") ?? options.find((exercise) => exercise.id === "floor_crunch");
}

function chooseBiceps(available: Exercise[], excluded: Set<string>): Exercise | undefined {
  const options = available.filter((exercise) => exercise.primaryMuscles.includes("biceps") && !excluded.has(exercise.id));
  return options.find((exercise) => exercise.id !== "bodyweight_curl") ?? options.find((exercise) => exercise.id === "bodyweight_curl");
}

// ─── Generate full program ────────────────────────────────────────────────────

export function getEligibleExercises(input: {
  equipmentIds: string[];
  experience: ExperienceLevel;
  extras?: Exercise[];
}): Exercise[] {
  return [...getExercisesByEquipment(input.equipmentIds), ...(input.extras ?? [])].filter((exercise) =>
    exerciseAllowed(exercise, input.experience),
  );
}

export function generateProgram(
  userProfile: UserProfile,
  gymProfile: GymProfile,
  extras: Exercise[] = [],
): Program {
  const splitType = selectSplitType(userProfile.daysPerWeek, userProfile.goal);
  const templates = SPLIT_TEMPLATES[splitType];
  const pool = getEligibleExercises({
    equipmentIds: gymProfile.availableEquipment,
    experience: userProfile.experience,
    extras,
  });
  const excludedIds = new Set(userProfile.excludedExercises);

  // Distribute days across templates (e.g. 4 days upper/lower → ULUL)
  const days: WorkoutDay[] = [];
  for (let i = 0; i < userProfile.daysPerWeek; i++) {
    const template = templates[i % templates.length]!;
    const day = buildWorkoutDay(
      template,
      pool,
      userProfile.goal,
      userProfile.experience,
      userProfile.sessionDurationMinutes,
      excludedIds,
      i
    );
    // If the template repeats, suffix the name
    if (i >= templates.length) {
      day.name = `${day.name} ${Math.floor(i / templates.length) + 1}`;
    }
    days.push(day);
  }

  // Compute weekly volume per muscle
  const weeklyVolume = tallyMuscleSets(
    pool,
    days.flatMap((day) => day.exercises),
  );

  return {
    id: crypto.randomUUID(),
    name: `${splitType.replace(/_/g, " ")} — ${userProfile.daysPerWeek}d/wk`,
    gymProfileId: gymProfile.id,
    userProfileId: userProfile.id,
    splitType,
    goal: userProfile.goal,
    days,
    weeklyVolume,
    generatedAt: new Date(),
    isActive: true,
    generationSnapshot: {
      catalogVersion: CATALOG_VERSION,
      experience: userProfile.experience,
      equipmentIds: [...gymProfile.availableEquipment],
      allowedCustomExerciseIds: extras.map((exercise) => exercise.id),
    },
  };
}
