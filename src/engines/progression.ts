import type {
  ExerciseLog,
  ProgressionRecommendation,
  ProgressionStatus,
  RepRange,
  WorkoutSession,
} from "@/types";

interface SetSummary {
  weightKg: number;
  completedReps: number[];
  targetRepRange: RepRange;
}

function analyzePerformance(log: ExerciseLog, targetRepRange: RepRange): SetSummary {
  const reps = log.sets.map((s) => s.reps);
  const weight = log.sets[0]?.weightKg ?? 0;
  return { weightKg: weight, completedReps: reps, targetRepRange };
}

/**
 * Did the athlete hit the top of their rep range in ALL sets?
 * If so, they're ready to progress.
 */
function allSetsAtTopOfRange(summary: SetSummary): boolean {
  return summary.completedReps.every((r) => r >= summary.targetRepRange.max);
}

/**
 * Did performance drop significantly across sets?
 * e.g. 10 / 8 / 6 — large drop signals too heavy or fatigue
 */
function hasLargeRepDrop(summary: SetSummary): boolean {
  if (summary.completedReps.length < 2) return false;
  const first = summary.completedReps[0]!;
  const last = summary.completedReps[summary.completedReps.length - 1]!;
  return first - last >= 3;
}

/**
 * Did the athlete fail to reach the bottom of the rep range in any set?
 */
function failedAnySet(summary: SetSummary): boolean {
  return summary.completedReps.some((r) => r < summary.targetRepRange.min);
}

/**
 * Standard weight increment by dumbbell vs barbell patterns
 */
function nextWeightUp(weightKg: number, exerciseId: string): number {
  // Dumbbells typically go in 2kg increments, bars in 2.5kg
  const isDumbbell = exerciseId.includes("dumbbell") || exerciseId.includes("curl");
  const increment = isDumbbell ? 2 : 2.5;
  return Math.round((weightKg + increment) * 2) / 2; // round to nearest 0.5
}

function nextWeightDown(weightKg: number): number {
  const decrement = 2.5;
  return Math.max(Math.round((weightKg - decrement) * 2) / 2, 0);
}

/**
 * Core progression recommendation for a single exercise.
 *
 * Logic:
 * - All sets at top of range → increase weight next session
 * - Failed any set or large drop → maintain weight, try to hit reps
 * - Failed multiple sets significantly → reduce weight
 */
export function recommendProgression(
  exerciseId: string,
  lastSession: ExerciseLog,
  targetRepRange: RepRange,
  sessionId: string
): ProgressionRecommendation {
  const summary = analyzePerformance(lastSession, targetRepRange);

  let status: ProgressionStatus;
  let recommendedWeightKg: number;
  let reason: string;

  const failed = failedAnySet(summary);
  const bigDrop = hasLargeRepDrop(summary);
  const allTopRange = allSetsAtTopOfRange(summary);

  // Count sets where reps were well below the minimum
  const setsWellBelow = summary.completedReps.filter(
    (r) => r < summary.targetRepRange.min - 2
  ).length;

  if (setsWellBelow >= 2) {
    status = "decrease_weight";
    recommendedWeightKg = nextWeightDown(summary.weightKg);
    reason = "progression.decrease";
  } else if (failed || bigDrop) {
    status = "maintain_weight";
    recommendedWeightKg = summary.weightKg;
    reason = "progression.hold";
  } else if (allTopRange) {
    status = "increase_weight";
    recommendedWeightKg = nextWeightUp(summary.weightKg, exerciseId);
    reason = "progression.increase";
  } else {
    status = "maintain_weight";
    recommendedWeightKg = summary.weightKg;
    reason = "progression.build";
  }

  return {
    exerciseId,
    status,
    recommendedWeightKg,
    recommendedRepRange: targetRepRange,
    reason,
    basedOnSessionId: sessionId,
  };
}

/**
 * Get all recommendations for a full workout session.
 */
export function recommendProgressionForSession(
  session: WorkoutSession,
  targetRepRangeByExercise: Record<string, RepRange>
): ProgressionRecommendation[] {
  return session.exercises
    .map((log) => {
      const targetRange = targetRepRangeByExercise[log.performedExerciseId];
      if (!targetRange || log.sets.length === 0) return null;
      return recommendProgression(
        log.performedExerciseId,
        log,
        targetRange,
        session.id
      );
    })
    .filter((r): r is ProgressionRecommendation => r !== null);
}
