// ─── Equipment ───────────────────────────────────────────────────────────────

export type EquipmentId =
  | "barbell"
  | "dumbbell"
  | "bench"
  | "cable_station"
  | "smith_machine"
  | "leg_press"
  | "hack_squat"
  | "leg_extension"
  | "leg_curl"
  | "chest_press_machine"
  | "shoulder_press_machine"
  | "lat_pulldown"
  | "seated_row"
  | "pec_deck"
  | "preacher_curl"
  | "tricep_pushdown"
  | "back_extension"
  | "treadmill"
  | "exercise_bike"
  | "ab_crunch_machine"
  | "pull_up_bar"
  | "dip_bar"
  | "kettlebell"
  | "resistance_bands"
  | "bodyweight";

export interface Equipment {
  id: EquipmentId;
  name: string;
  category: "free_weights" | "machines" | "cables" | "bodyweight" | "other";
}

// ─── Muscles ─────────────────────────────────────────────────────────────────

export type MuscleId =
  | "chest"
  | "upper_chest"
  | "lower_chest"
  | "front_delts"
  | "side_delts"
  | "rear_delts"
  | "triceps"
  | "biceps"
  | "forearms"
  | "upper_back"
  | "lats"
  | "lower_back"
  | "traps"
  | "rhomboids"
  | "quads"
  | "hamstrings"
  | "glutes"
  | "calves"
  | "abs"
  | "obliques"
  | "hip_flexors";

// ─── Movement patterns ───────────────────────────────────────────────────────

export type MovementPattern =
  | "horizontal_push"
  | "horizontal_pull"
  | "vertical_push"
  | "vertical_pull"
  | "squat"
  | "hinge"
  | "lunge"
  | "carry"
  | "isolation_push"
  | "isolation_pull"
  | "core"
  | "cardio";

// ─── Exercise ────────────────────────────────────────────────────────────────

export type ActivityLevel = "sedentary" | "light" | "moderate" | "very" | "extreme";
export type Difficulty = "beginner" | "intermediate" | "advanced";
export type JointDemand = "low" | "medium" | "high";

export interface RepRange {
  min: number;
  max: number;
}

export interface Exercise {
  id: string;
  name: string;
  movementPattern: MovementPattern;
  primaryMuscles: MuscleId[];
  secondaryMuscles: MuscleId[];
  equipment: EquipmentId[];
  /** Which equipment limit this lift uses. Falls back to the equipment list. */
  equipmentType?: "dumbbell" | "barbell" | "machine" | "cable" | "bodyweight";
  /** Replaces the equipment default for this lift. A gym limit can still raise the cap. */
  loadRules?: {
    minWeight?: number;
    maxWeight?: number;
    step?: number;
    unit?: "kg";
    loadMeaning?: "per_side" | "total";
    allowsExternalLoad?: boolean;
  };
  /** Finer than the ticked gym item. A barbell station already provides plates, rack, and floor. */
  capabilities?: string[];
  difficulty: Difficulty;
  jointDemand: JointDemand;
  /** High means a beginner should not be given this lift. */
  techniqueRisk?: "low" | "medium" | "high";
  /** Lowest experience that should see this lift. */
  requiresExperience?: ExperienceLevel;
  /** Goal-specific rep ranges */
  repRanges: {
    strength: RepRange;
    hypertrophy: RepRange;
    endurance: RepRange;
  };
  /** IDs of exercises that can substitute this one (ordered best → acceptable) */
  alternatives: string[];
  /** Similarity score key used by substitution engine */
  movementSimilarityGroup: string;
  /** Near-duplicates. A workout keeps one exercise from the group. */
  variantGroup?: string;
  animationUrl?: string;
  setupInstructions?: string[];
  formCues?: string[];
  /** Things that turn the lift into a different exercise. */
  commonMistakes?: string[];
  /** Same data the workout screen, the exercise page, and later coaching read. */
  instructions?: {
    setup: string[];
    execution: string[];
    mistakes: string[];
    cues: string[];
  };
  /**
   * both: one logged weight, repeated each side (the number is per side).
   * left_right: separate sides, not used by the logger yet.
   * not_applicable: one weight for the whole exercise.
   */
  trackingSide?: "both" | "left_right" | "not_applicable";
  trackingType?: "weight_reps" | "bodyweight_reps" | "assisted_reps" | "duration" | "distance" | "weight_distance" | "reps_only";
  /** none: one number for the whole lift. per_side: one number, each side. left_right is not logged yet. */
  sideTracking?: "none" | "per_side" | "left_right";
  unilateral?: boolean;
  /** per_side: the logged kilograms are for one side. total: the logged kilograms are the whole lift. */
  loadMeaning?: "per_side" | "total";
  /**
   * Visual sequence of the lift. `overview` is one composite of the positions.
   * The sentences stay outside the image so they can be translated.
   */
  formGuide?: {
    /** Reviewed means the composite picture has been checked against the movement. */
    status?: "reviewed";
    /** One strip of every position in a single repetition. */
    overviewImage?: string;
    /** Equal columns in that strip. Three-step photos omit this. */
    frames?: number;
    overview?: string;
    positions: {
      key: string;
      label: string;
      callout: string;
    }[];
    checks?: string[];
  };
  /** Shown as a detailed guide only after the cues have been reviewed. */
  contentStatus?: "draft" | "reviewed";
  recommendedWorkingSets?: { min: number; max: number };
  /** When set, this replaces the app-wide default of 4 working sets. */
  workingSetsOverride?: number;
  /** Helpful, not required. A bench you can brace on does not block a dumbbell row. */
  optionalEquipment?: EquipmentId[];
  /** Muscles with contribution level for animated diagram */
  muscleMap: Partial<Record<MuscleId, "primary" | "secondary">>;
}

// ─── User Profile ────────────────────────────────────────────────────────────

export type Goal = "muscle_gain" | "strength" | "fat_loss" | "endurance" | "general_fitness";
export type ExperienceLevel = "beginner" | "intermediate" | "advanced";
export type TrainingPreference = "machines" | "free_weights" | "mixed";
export type BodyFocus =
  | "balanced"
  | "chest"
  | "back"
  | "shoulders"
  | "arms"
  | "legs"
  | "core";

export interface UserProfile {
  id: string;
  name: string;
  goal: Goal;
  experience: ExperienceLevel;
  daysPerWeek: number;
  sessionDurationMinutes: number;
  trainingPreference: TrainingPreference;
  bodyFocus: BodyFocus;
  excludedExercises: string[]; // exercise IDs user dislikes
  limitations: string[]; // e.g. "no overhead pressing", "knee pain"
  /** How the app addresses the person. Not used in calorie math. */
  feel?: "woman" | "man";
  /** Set only after the person answers the Muslim-name prompt. */
  muslim?: boolean;
  /** Optional short note from that prompt. */
  muslimNote?: string;
  /** Optional body details for an estimated calorie range. Missing fields mean no estimate. */
  age?: number;
  /** Biological sex for the energy estimate. Separate from how the app addresses the person. */
  sex?: "woman" | "man";
  heightCm?: number;
  weightKg?: number;
  activity?: ActivityLevel;
  createdAt: Date;
  updatedAt: Date;
}

// ─── Gym Profile ─────────────────────────────────────────────────────────────

export interface MachineSetup {
  exerciseId: string;
  seatPosition?: string;
  backPadPosition?: string;
  handlePosition?: string;
  notes?: string;
  savedAt: Date;
}

export interface GymProfile {
  id: string;
  name: string; // "My Main Gym", "Home", "Hotel Gym"
  availableEquipment: EquipmentId[];
  /** Per-gym sanity caps, such as a 70 kg dumbbell set. Empty means the built-in caps. */
  equipmentLimits?: Partial<Record<"dumbbell" | "barbell" | "machine" | "cable" | "bodyweight", { minWeight?: number; maxWeight?: number; step?: number }>>;
  machineSetups: MachineSetup[];
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Source of truth:
// Profile: who is training.
// GymProfile: what equipment is here.
// Exercise catalog: what a lift is and what it requires.
// Program: what kind of training each weekday needs, plus the inputs that filled it.
// Generator: which eligible exercises fill that need.
// Workout session: what the person actually did, including swaps.
// History: completed sessions.
// The screens only display and edit these. They do not invent the rules.

// ─── Program ─────────────────────────────────────────────────────────────────

export type SplitType =
  | "full_body"
  | "upper_lower"
  | "push_pull_legs"
  | "five_day"
  | "body_part"
  | "push_pull"
  | "upper_lower_full";

export interface WorkoutExercise {
  exerciseId: string;
  sets: number;
  repRange: RepRange;
  restSeconds: number;
  /** How many warm-up sets to suggest */
  warmUpSets: number;
  order: number;
  /** Main work for the day, or an arm/core add-on after it. */
  role?: "main" | "accessory";
  accessoryType?: "back" | "arms" | "core";
  /** Which accessory sentence to show. The words live in the interface, not in the name. */
  reason?: "back" | "arms" | "core";
  notes?: string;
}

export interface MovementNeed {
  role: "main" | "accessory";
  movementPattern: MovementPattern;
  accessoryType?: "back" | "arms" | "core";
}

export interface WorkoutDay {
  id: string;
  name: string; // "Push A", "Full Body 1", "Upper"
  dayOfWeek?: number; // 0 = Monday, optional
  /** What the day needs. The exercise list is a fill for the current gym, not this need. */
  intent?: MovementNeed[];
  exercises: WorkoutExercise[];
  estimatedDurationMinutes: number;
  targetMuscles: MuscleId[];
}

export type WeekdayName = "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday" | "sunday";

/** Inputs the plan was built from. Drop this and it can be rebuilt. It is not the list of eligible lifts. */
export interface GenerationSnapshot {
  catalogVersion: number;
  experience: ExperienceLevel;
  equipmentIds: EquipmentId[];
  allowedCustomExerciseIds: string[];
}

export interface Program {
  id: string;
  name: string;
  gymProfileId: string;
  userProfileId: string;
  splitType: SplitType;
  goal?: Goal;
  days: WorkoutDay[];
  /** Weekday to the kind of session, such as monday → push. */
  schedule?: Partial<Record<WeekdayName, string>>;
  weeklyVolume: Partial<Record<MuscleId, number>>; // sets per muscle per week
  generatedAt: Date;
  isActive: boolean;
  generationSnapshot?: GenerationSnapshot;
}

export interface CustomExercise {
  id: string;
  name: string;
  source: "custom";
  /** Empty until the person classifies it. A name alone is track-only. */
  movementPattern?: MovementPattern | null;
  primaryMuscles: MuscleId[];
  secondaryMuscles?: MuscleId[];
  equipment: EquipmentId[];
  trackingType: "weight_reps" | "bodyweight_reps" | "duration";
  allowInPlans: boolean;
  createdAt: Date;
}

// ─── Workout Session ─────────────────────────────────────────────────────────

export interface SetRecord {
  setNumber: number;
  weightKg: number;
  reps: number;
  assistanceKg?: number;
  durationMinutes?: number;
  distanceMeters?: number;
  rpe?: number; // Rate of Perceived Exertion 1–10
  completedAt: Date;
}

export interface ExerciseLog {
  exerciseId: string;
  /** The exercise actually performed (may differ from planned if swapped) */
  performedExerciseId: string;
  wasSwapped: boolean;
  sets: SetRecord[];
  notes?: string;
}

export interface WorkoutSession {
  id: string;
  programId: string;
  workoutDayId: string;
  gymProfileId: string;
  startedAt: Date;
  completedAt?: Date;
  /** Time the clock was paused, so a finished session is the time that counted. */
  pausedMs?: number;
  exercises: ExerciseLog[];
  overallRpe?: number;
  notes?: string;
}

// ─── Personal Records ────────────────────────────────────────────────────────

export interface PersonalRecord {
  id: string;
  exerciseId: string;
  weightKg: number;
  reps: number;
  achievedAt: Date;
  sessionId: string;
}

// ─── Progression ─────────────────────────────────────────────────────────────

export type ProgressionStatus =
  | "increase_weight"
  | "maintain_weight"
  | "decrease_weight"
  | "deload";

export interface ProgressionRecommendation {
  exerciseId: string;
  status: ProgressionStatus;
  recommendedWeightKg: number;
  recommendedRepRange: RepRange;
  reason: string;
  basedOnSessionId: string;
}

// ─── Substitution ────────────────────────────────────────────────────────────

export interface SubstitutionMatch {
  exerciseId: string;
  exercise: Exercise;
  matchScore: number; // 0–100
  matchReasons: string[];
}
