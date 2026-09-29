"use client";

import { getExercise } from "@/data/exercises/catalog";
import { howKey, sceneForExercise } from "@/components/visuals/ExerciseScene";
import { muscleName } from "@/i18n";
import { useCopy } from "@/i18n/client";

interface FormSheetProps {
  exerciseId: string;
  exerciseName: string;
  onDismiss: () => void;
}

export function FormSheet({
  exerciseId,
  exerciseName,
  onDismiss,
}: FormSheetProps) {
  const { copy, flow, guide, locale } = useCopy();
  const exercise = getExercise(exerciseId);
  const setup = exercise?.setupInstructions ?? [];
  const steps = exercise?.formCues?.length
    ? exercise.formCues
    : guide[howKey(sceneForExercise(exerciseId))].split("|");

  return (
    <>
      <div className="fixed inset-0 bg-black/70 z-40" onClick={onDismiss} />
      <div className="fixed bottom-0 left-0 right-0 z-50 bg-zinc-950 rounded-t-3xl px-6 pt-4 pb-10 max-h-[85vh] overflow-y-auto">
        <div className="w-10 h-1 bg-zinc-700 rounded-full mx-auto mb-6" />
        <p className="text-xs text-zinc-500 uppercase tracking-widest">{copy.workoutForm}</p>
        <h2 className="text-2xl font-black mt-1">{exerciseName}</h2>

        {exercise && (
          <div className="mt-4 flex flex-wrap gap-2">
            {exercise.primaryMuscles.map((m) => (
              <span
                key={m}
                className="bg-emerald-900/60 text-emerald-300 text-xs font-medium px-2 py-0.5 rounded-full"
              >
                {muscleName(locale, m)}
              </span>
            ))}
          </div>
        )}

        {setup.length > 0 && (
          <section className="mt-6">
            <p className="text-[10px] text-zinc-500 uppercase tracking-widest mb-2">
              {copy.workoutSetup}
            </p>
            <ul className="space-y-2">
              {setup.map((line) => (
                <li key={line} className="text-sm text-zinc-200">
                  {line}
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="mt-6">
          <p className="text-[10px] text-zinc-500 uppercase tracking-widest mb-2">
            {flow.cues}
          </p>
          <ul className="space-y-2">
            {steps.map((cue) => (
              <li key={cue} className="bg-zinc-900 rounded-xl px-4 py-3 text-sm text-white">
                {cue}
              </li>
            ))}
          </ul>
        </section>

        <button
          onClick={onDismiss}
          className="mt-6 w-full bg-emerald-500 text-black font-bold rounded-2xl py-4"
        >
          {flow.backToSets}
        </button>
      </div>
    </>
  );
}
