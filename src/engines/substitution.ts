import type { Exercise, SubstitutionMatch } from "@/types";
import { EXERCISE_MAP, EXERCISES } from "@/data/exercises/catalog";

/**
 * Scores how well a candidate exercise substitutes the original.
 * Returns 0–100.
 */
function scoreSubstitution(original: Exercise, candidate: Exercise): number {
  if (candidate.id === original.id) return 0; // can't substitute itself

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

  if (candidate.movementPattern === original.movementPattern)
    reasons.push(`Same movement pattern (${original.movementPattern.replace(/_/g, " ")})`);

  if (candidate.movementSimilarityGroup === original.movementSimilarityGroup)
    reasons.push("Same exercise family");

  const primaryOverlap = candidate.primaryMuscles.filter((m) =>
    original.primaryMuscles.includes(m)
  );
  if (primaryOverlap.length > 0)
    reasons.push(`Targets ${primaryOverlap.join(", ").replace(/_/g, " ")}`);

  if (candidate.jointDemand === "low" && original.jointDemand !== "low")
    reasons.push("Lower joint demand");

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

  const equipmentSet = new Set(availableEquipment);

  // Build candidate pool: explicit alternatives first, then catalog
  const alternativeIds = new Set(original.alternatives);
  const candidates = EXERCISES.filter((e) => {
    if (e.id === exerciseId) return false;
    // Must be doable with available equipment
    return e.equipment.every((eq) => equipmentSet.has(eq));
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
    .filter((m) => m.matchScore > 30) // minimum viability threshold
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, limit);
}
