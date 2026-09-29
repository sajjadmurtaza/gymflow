import type { Exercise, SubstitutionMatch } from "@/types";
import { EXERCISE_MAP, EXERCISES, gearCovers, needsGear } from "@/data/exercises/catalog";

/**
 * Scores how well a candidate exercise substitutes the original.
 * Returns 0–100.
 */
function scoreSubstitution(original: Exercise, candidate: Exercise): number {
  let score = 0;

  // Same movement pattern — biggest factor (40 pts)
  if (candidate.movementPattern === original.movementPattern) score += 40;

  // Same similarity group — strong signal (25 pts)
  if (candidate.movementSimilarityGroup === original.movementSimilarityGroup)
    score += 25;

  // Primary muscle overlap (up to 20 pts)
  const primaryOverlap = candidate.primaryMuscles.filter((m) =>
    original.primaryMuscles.includes(m)
  ).length;
  score += Math.min(primaryOverlap * 10, 20);

  // Difficulty match (10 pts)
  if (candidate.difficulty === original.difficulty) score += 10;

  // Lower joint demand is a bonus (5 pts)
  const demandOrder = { low: 0, medium: 1, high: 2 };
  if (demandOrder[candidate.jointDemand] <= demandOrder[original.jointDemand])
    score += 5;

  return Math.min(score, 100);
}

function buildMatchReasons(original: Exercise, candidate: Exercise): string[] {
  const reasons: string[] = [];

  if (candidate.movementPattern === original.movementPattern) reasons.push("swap.samePattern");

  if (candidate.movementSimilarityGroup === original.movementSimilarityGroup) reasons.push("swap.sameFamily");

  const primaryOverlap = candidate.primaryMuscles.filter((m) => original.primaryMuscles.includes(m));
  if (primaryOverlap.length > 0) reasons.push("swap.targets");

  if (candidate.jointDemand === "low" && original.jointDemand !== "low") reasons.push("swap.lowerDemand");

  return reasons;
}

/**
 * Find the best substitutions for an exercise given available equipment.
 * Returns ranked list, best first.
 */
export function findSubstitutions(
  exerciseId: string,
  availableEquipment: string[],
  limit = 5
): SubstitutionMatch[] {
  const original = EXERCISE_MAP.get(exerciseId);
  if (!original) return [];

  const alternativeIds = new Set(original.alternatives);
  const candidates = EXERCISES.filter((exercise) => {
    if (exercise.id === exerciseId) return false;
    if (exercise.movementPattern !== original.movementPattern) return false;
    const sharesMuscle = exercise.primaryMuscles.some((muscle) => original.primaryMuscles.includes(muscle));
    if (!alternativeIds.has(exercise.id) && !sharesMuscle) return false;
    return gearCovers(needsGear(exercise), availableEquipment);
  });

  return candidates
    .map((candidate) => {
      const score = scoreSubstitution(original, candidate);
      // Boost explicitly listed alternatives by 10 pts
      const boostedScore = alternativeIds.has(candidate.id)
        ? Math.min(score + 10, 100)
        : score;

      return {
        exerciseId: candidate.id,
        exercise: candidate,
        matchScore: boostedScore,
        matchReasons: buildMatchReasons(original, candidate),
      } satisfies SubstitutionMatch;
    })
    .filter((m) => m.matchScore >= 40 && m.exercise.movementPattern === original.movementPattern)
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, limit);
}
