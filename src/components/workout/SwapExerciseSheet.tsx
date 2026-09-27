"use client";

import { useMemo } from "react";
import type { SubstitutionMatch } from "@/types";
import { findSubstitutions } from "@/engines/substitution";
import { exerciseName, format, matchLabel, muscleName } from "@/i18n";
import { useCopy } from "@/i18n/client";
import { sheetClass } from "@/components/shell/AppShell";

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
  const { copy, flow, locale } = useCopy();
  const label = matchLabel(locale, match.matchScore);

  return (
    <button
      onClick={() => onSelect(match.exerciseId)}
      className="w-full text-left bg-elevated rounded-[20px] p-5 border border-line"
    >
      {/* Title row */}
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-[17px] font-semibold leading-snug text-ink">
          {exerciseName(locale, match.exerciseId)}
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
            {copy.primary}
          </p>
          <div className="flex flex-wrap gap-1">
            {match.exercise.primaryMuscles.map((m) => (
              <span
                key={m}
                className="bg-muscle/15 text-muscle text-xs font-medium px-2 py-0.5 rounded-full"
              >
                {muscleName(locale, m)}
              </span>
            ))}
          </div>
        </div>

        {match.exercise.secondaryMuscles.length > 0 && (
          <div>
            <p className="text-[10px] text-zinc-500 uppercase tracking-widest mb-1">
              {copy.secondary}
            </p>
            <div className="flex flex-wrap gap-1">
              {match.exercise.secondaryMuscles.slice(0, 2).map((m) => (
                <span
                  key={m}
                  className="bg-graphite text-muscle-soft text-xs font-medium px-2 py-0.5 rounded-full"
                >
                  {muscleName(locale, m)}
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
              ↳ {reasonText(flow, reason)}
            </p>
          ))}
          <p className="text-xs text-zinc-500">{format(copy.swapAvailable, { gym: gymName })}</p>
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
  const { locale } = useCopy();
  const label = matchLabel(locale, match.matchScore);

  return (
    <button
      onClick={() => onSelect(match.exerciseId)}
      aria-label={`${exerciseName(locale, match.exerciseId)} ${label}`}
      className="w-full flex items-center justify-between min-h-14 border-b border-line last:border-0 px-1"
    >
      <div className="text-left">
        <p className="font-semibold text-ink">{exerciseName(locale, match.exerciseId)}</p>
        <p className="text-xs text-muted mt-0.5">
          {match.exercise.primaryMuscles.map((id) => muscleName(locale, id)).join(", ")}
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
  gymName,
  onSelect,
  onDismiss,
}: SwapExerciseSheetProps) {
  const { copy } = useCopy();
  const gym = gymName || copy.gymTitle;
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
      <div className={`fixed bottom-0 left-1/2 z-50 -translate-x-1/2 rounded-t-[28px] bg-surface px-5 pt-4 pb-10 max-h-[88vh] overflow-y-auto ${sheetClass}`}>
        {/* Drag handle */}
        <div className="w-10 h-1 bg-zinc-700 rounded-full mx-auto mb-6" />

        {/* Header */}
        <div className="mb-2">
          <p className="text-xs text-zinc-500 uppercase tracking-widest">
            {copy.workoutBusy}
          </p>
          <h2 className="text-2xl font-semibold mt-1">
            {format(copy.swapReplace, { name: exerciseName })}
          </h2>
        </div>

        {matches.length === 0 && (
          <div className="py-12 text-center text-zinc-500">
            <p>{copy.swapEmpty}</p>
            <p className="text-sm mt-2">{copy.swapEmptyHint}</p>
          </div>
        )}

        {best && (
          <>
            {/* Best match */}
            <section className="mt-6">
              <p className="text-[10px] text-zinc-500 uppercase tracking-widest mb-3">
                {copy.swapBest}
              </p>
              <BestMatchCard
                match={best}
                gymName={gym}
                onSelect={onSelect}
              />
            </section>

            {/* Other options */}
            {others.length > 0 && (
              <section className="mt-6">
                <p className="text-[10px] text-zinc-500 uppercase tracking-widest mb-2">
                  {copy.swapOther}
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
          {copy.swapKeep}
        </button>
      </div>
    </>
  );
}

function reasonText(
  labels: { samePattern: string; sameFamily: string; targetsReason: string; lowerDemand: string },
  code: string,
): string {
  if (code === "swap.samePattern") return labels.samePattern;
  if (code === "swap.sameFamily") return labels.sameFamily;
  if (code === "swap.targets") return labels.targetsReason;
  if (code === "swap.lowerDemand") return labels.lowerDemand;
  return code;
}
