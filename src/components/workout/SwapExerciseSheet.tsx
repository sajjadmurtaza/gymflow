"use client";

import { useMemo } from "react";
import type { SubstitutionMatch } from "@/types";
import { findSubstitutions } from "@/engines/substitution";

// ─── Quality label ────────────────────────────────────────────────────────────

function qualityLabel(score: number): { label: string; color: string } {
  if (score >= 88) return { label: "Excellent match", color: "text-emerald-400" };
  if (score >= 70) return { label: "Close match", color: "text-yellow-400" };
  if (score >= 50) return { label: "Alternative", color: "text-zinc-400" };
  return { label: "Partial match", color: "text-zinc-500" };
}

function formatMuscle(id: string): string {
  const names: Record<string, string> = {
    chest: "Chest",
    upper_chest: "Upper Chest",
    lower_chest: "Lower Chest",
    front_delts: "Front Delts",
    side_delts: "Side Delts",
    rear_delts: "Rear Delts",
    triceps: "Triceps",
    biceps: "Biceps",
    forearms: "Forearms",
    upper_back: "Upper Back",
    lats: "Lats",
    lower_back: "Lower Back",
    traps: "Traps",
    rhomboids: "Rhomboids",
    quads: "Quadriceps",
    hamstrings: "Hamstrings",
    glutes: "Glutes",
    calves: "Calves",
    abs: "Abs",
    obliques: "Obliques",
    hip_flexors: "Hip Flexors",
  };
  return names[id] ?? id;
}

// ─── Best match card ──────────────────────────────────────────────────────────

function BestMatchCard({
  match,
  gymName,
  onSelect,
}: {
  match: SubstitutionMatch;
  gymName: string;
  onSelect: (id: string) => void;
}) {
  const { label, color } = qualityLabel(match.matchScore);

  return (
    <button
      onClick={() => onSelect(match.exerciseId)}
      className="w-full text-left bg-elevated rounded-[20px] p-5 border border-line"
    >
      {/* Title row */}
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-[17px] font-semibold leading-snug text-ink">
          {match.exercise.name}
        </h3>
        <span className="text-xs font-medium text-lime shrink-0 mt-1">
          {label}
        </span>
      </div>

      {/* Score bar */}
      <div className="mt-3 h-1.5 bg-graphite rounded-full overflow-hidden">
        <div
          className="h-full bg-lime rounded-full transition-all"
          style={{ width: `${match.matchScore}%` }}
        />
      </div>

      {/* Muscles */}
      <div className="mt-4 flex gap-6">
        <div>
          <p className="text-[10px] text-zinc-500 uppercase tracking-widest mb-1">
            Primary
          </p>
          <div className="flex flex-wrap gap-1">
            {match.exercise.primaryMuscles.map((m) => (
              <span
                key={m}
                className="bg-muscle/15 text-muscle text-xs font-medium px-2 py-0.5 rounded-full"
              >
                {formatMuscle(m)}
              </span>
            ))}
          </div>
        </div>

        {match.exercise.secondaryMuscles.length > 0 && (
          <div>
            <p className="text-[10px] text-zinc-500 uppercase tracking-widest mb-1">
              Secondary
            </p>
            <div className="flex flex-wrap gap-1">
              {match.exercise.secondaryMuscles.slice(0, 2).map((m) => (
                <span
                  key={m}
                  className="bg-graphite text-muscle-soft text-xs font-medium px-2 py-0.5 rounded-full"
                >
                  {formatMuscle(m)}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Why reasons */}
      {match.matchReasons.length > 0 && (
        <div className="mt-4 space-y-1">
          {match.matchReasons.slice(0, 2).map((reason) => (
            <p key={reason} className="text-xs text-zinc-400">
              ↳ {reason}
            </p>
          ))}
          <p className="text-xs text-zinc-500">Available in {gymName}</p>
        </div>
      )}
    </button>
  );
}

// ─── Other options row ────────────────────────────────────────────────────────

function OtherOptionRow({
  match,
  onSelect,
}: {
  match: SubstitutionMatch;
  onSelect: (id: string) => void;
}) {
  const { label: _label } = qualityLabel(match.matchScore);

  return (
    <button
      onClick={() => onSelect(match.exerciseId)}
      aria-label={`${match.exercise.name} ${_label}`}
      className="w-full flex items-center justify-between min-h-14 border-b border-line last:border-0 px-1"
    >
      <div className="text-left">
        <p className="font-semibold text-ink">{match.exercise.name}</p>
        <p className="text-xs text-muted mt-0.5">
          {match.exercise.primaryMuscles.map(formatMuscle).join(", ")}
        </p>
      </div>
      <span className="text-xs font-medium text-muted ml-4 shrink-0">›</span>
    </button>
  );
}

// ─── Sheet ────────────────────────────────────────────────────────────────────

interface SwapExerciseSheetProps {
  exerciseId: string;
  exerciseName: string;
  availableEquipment: string[];
  gymName?: string;
  onSelect: (exerciseId: string) => void;
  onDismiss: () => void;
}

export function SwapExerciseSheet({
  exerciseId,
  exerciseName,
  availableEquipment,
  gymName = "My Gym",
  onSelect,
  onDismiss,
}: SwapExerciseSheetProps) {
  const matches = useMemo(
    () => findSubstitutions(exerciseId, availableEquipment, 6),
    [exerciseId, availableEquipment]
  );

  const [best, ...others] = matches;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/70 z-40"
        onClick={onDismiss}
      />

      {/* Sheet */}
      <div className="fixed bottom-0 left-1/2 z-50 w-full max-w-[430px] -translate-x-1/2 rounded-t-[28px] bg-surface px-5 pt-4 pb-10 max-h-[88vh] overflow-y-auto">
        {/* Drag handle */}
        <div className="w-10 h-1 bg-zinc-700 rounded-full mx-auto mb-6" />

        {/* Header */}
        <div className="mb-2">
          <p className="text-xs text-zinc-500 uppercase tracking-widest">
            Machine busy
          </p>
          <h2 className="text-2xl font-semibold mt-1">
            Replace {exerciseName}
          </h2>
        </div>

        {matches.length === 0 && (
          <div className="py-12 text-center text-zinc-500">
            <p>No substitutions available with current equipment.</p>
            <p className="text-sm mt-2">Update your gym profile to unlock more exercises.</p>
          </div>
        )}

        {best && (
          <>
            {/* Best match */}
            <section className="mt-6">
              <p className="text-[10px] text-zinc-500 uppercase tracking-widest mb-3">
                Best Match
              </p>
              <BestMatchCard
                match={best}
                gymName={gymName}
                onSelect={onSelect}
              />
            </section>

            {/* Other options */}
            {others.length > 0 && (
              <section className="mt-6">
                <p className="text-[10px] text-zinc-500 uppercase tracking-widest mb-2">
                  Other Options
                </p>
                <div className="bg-elevated rounded-[20px] px-4">
                  {others.map((match) => (
                    <OtherOptionRow
                      key={match.exerciseId}
                      match={match}
                      onSelect={onSelect}
                    />
                  ))}
                </div>
              </section>
            )}
          </>
        )}

        {/* Cancel */}
        <button
          onClick={onDismiss}
          className="mt-6 w-full text-muted font-medium py-3"
        >
          Keep original exercise
        </button>
      </div>
    </>
  );
}
