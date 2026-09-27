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
  difficulty: Difficulty;
  jointDemand: JointDemand;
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
  animationUrl?: string;
  setupInstructions?: string[];
  formCues?: string[];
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
  feel?: "woman" | "man";
  /** Optional body details for an estimated calorie range. Missing fields mean no estimate. */
  age?: number;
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
  machineSetups: MachineSetup[];
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// ─── Program ─────────────────────────────────────────────────────────────────

export type SplitType =
  | "full_body"
  | "upper_lower"
  | "push_pull_legs"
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
  notes?: string;
}

export interface WorkoutDay {
  id: string;
  name: string; // "Push A", "Full Body 1", "Upper"
  dayOfWeek?: number; // 0 = Monday, optional
  exercises: WorkoutExercise[];
  estimatedDurationMinutes: number;
  targetMuscles: MuscleId[];
}

export interface Program {
  id: string;
  name: string;
  gymProfileId: string;
  userProfileId: string;
  splitType: SplitType;
  goal?: Goal;
  days: WorkoutDay[];
  weeklyVolume: Partial<Record<MuscleId, number>>; // sets per muscle per week
  generatedAt: Date;
  isActive: boolean;
}

// ─── Workout Session ─────────────────────────────────────────────────────────

export interface SetRecord {
  setNumber: number;
  weightKg: number;
  reps: number;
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
