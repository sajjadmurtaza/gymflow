"use client";

import { useEffect, useRef, useState } from "react";
import { progressionText } from "@/i18n";
import { useCopy } from "@/i18n/client";
import type { MachineSetup, ProgressionRecommendation } from "@/types";

// ─── Types ────────────────────────────────────────────────────────────────────

interface LastSession {
  weightKg: number;
  reps: number[];
}

interface TodaySet {
  setNumber: number;
  weightKg: number;
  reps: number | null; // null = not yet logged
  target: number;
}

interface ExerciseCardProps {
  exerciseName: string;
  exerciseId: string;
  setup?: MachineSetup;
  lastSession?: LastSession;
  recommendation: ProgressionRecommendation;
  totalSets: number;
  onSetComplete: (setNumber: number, weightKg: number, reps: number) => void;
  onSaveSetup: (setup: Partial<MachineSetup>) => void;
  onSwap: () => void;
  onViewForm: () => void;
  onAllSetsComplete: () => void;
}

// ─── Setup row ────────────────────────────────────────────────────────────────

function SetupRow({
  label,
  value,
  editLabel,
  saveLabel,
  onEdit,
}: {
  label: string;
  value: string;
  editLabel: string;
  saveLabel: string;
  onEdit: (v: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  function commit() {
    onEdit(draft);
    setEditing(false);
  }

  return (
    <div className="flex items-center justify-between py-3 border-b border-zinc-800 last:border-0">
      <span className="text-zinc-400 text-sm">{label}</span>
      {editing ? (
        <div className="flex items-center gap-2">
          <input
            className="w-16 bg-zinc-800 text-white text-right rounded-lg px-2 py-1 text-sm font-mono"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && commit()}
            autoFocus
          />
          <button
            onClick={commit}
            className="text-emerald-400 text-sm font-medium"
          >
            {saveLabel}
          </button>
        </div>
      ) : (
        <button
          onClick={() => setEditing(true)}
          className="text-white font-semibold text-sm font-mono hover:text-emerald-400 transition-colors"
        >
          {value} <span className="text-zinc-600 text-xs ml-1">{editLabel}</span>
        </button>
      )}
    </div>
  );
}

// ─── Set row ──────────────────────────────────────────────────────────────────

function SetRow({
  set,
  isActive,
  unit,
  repsLabel,
  doneLabel,
  onLog,
}: {
  set: TodaySet;
  isActive: boolean;
  unit: string;
  repsLabel: string;
  doneLabel: string;
  onLog: (reps: number) => void;
}) {
  const [repsInput, setRepsInput] = useState(String(set.target));
  const done = set.reps !== null;

  return (
    <div
      className={`flex items-center gap-4 rounded-xl px-4 py-3.5 transition-colors ${
        done
          ? "bg-emerald-950/60 border border-emerald-900"
          : isActive
          ? "bg-zinc-800 border border-zinc-600 ring-1 ring-emerald-500/30"
          : "bg-zinc-900 border border-transparent"
      }`}
    >
      {/* Set number */}
      <span
        className={`text-xs font-bold w-5 text-center ${
          done ? "text-emerald-400" : "text-zinc-500"
        }`}
      >
        {done ? "✓" : set.setNumber}
      </span>

      {/* Weight */}
      <span className="font-mono text-white w-20">
        {set.weightKg} {unit}
      </span>

      {/* Reps */}
      <div className="flex-1">
        {done ? (
          <span className="font-mono text-emerald-300">{set.reps} {repsLabel}</span>
        ) : isActive ? (
          <div className="flex items-center gap-2">
            <input
              type="number"
              inputMode="numeric"
              value={repsInput}
              onChange={(e) => setRepsInput(e.target.value)}
              className="w-16 bg-zinc-700 text-white text-center rounded-lg py-1 font-mono text-sm border border-zinc-600 focus:border-emerald-500 outline-none"
            />
            <span className="text-zinc-500 text-xs">{repsLabel}</span>
          </div>
        ) : (
          <span className="text-zinc-600 font-mono">{set.target} {repsLabel}</span>
        )}
      </div>

      {/* Log button */}
      {isActive && !done && (
        <button
          onClick={() => onLog(parseInt(repsInput, 10) || set.target)}
          className="bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold rounded-lg px-3 py-1.5 transition-colors"
        >
          {doneLabel}
        </button>
      )}
    </div>
  );
}

// ─── Main card ────────────────────────────────────────────────────────────────

export function ExerciseCard({
  exerciseName,
  setup,
  lastSession,
  recommendation,
  totalSets,
  onSetComplete,
  onSaveSetup,
  onSwap,
  onViewForm,
  onAllSetsComplete,
}: ExerciseCardProps) {
  const { copy, flow, guide, locale } = useCopy();
  const [sets, setSets] = useState<TodaySet[]>(
    Array.from({ length: totalSets }, (_, i) => ({
      setNumber: i + 1,
      weightKg: recommendation.recommendedWeightKg,
      reps: null,
      target: recommendation.recommendedRepRange.max,
    }))
  );

  const [setupState, setSetupState] = useState({
    seat: setup?.seatPosition ?? "—",
    backrest: setup?.backPadPosition ?? "—",
    footplate: setup?.handlePosition ?? flow.standard,
  });

  const nextSetIdx = sets.findIndex((s) => s.reps === null);
  const allDone = nextSetIdx === -1;
  const notified = useRef(false);

  useEffect(() => {
    if (allDone && !notified.current) {
      notified.current = true;
      onAllSetsComplete();
    }
  }, [allDone, onAllSetsComplete]);

  function logSet(idx: number, reps: number) {
    setSets((prev) =>
      prev.map((s, i) => (i === idx ? { ...s, reps } : s))
    );
    onSetComplete(idx + 1, sets[idx]!.weightKg, reps);
  }

  function updateSetup(key: keyof typeof setupState, value: string) {
    const updated = { ...setupState, [key]: value };
    setSetupState(updated);
    onSaveSetup({
      seatPosition: updated.seat,
      backPadPosition: updated.backrest,
      handlePosition: updated.footplate,
      savedAt: new Date(),
    });
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Machine setup */}
      {(setup || setupState.seat !== "—") && (
        <section className="bg-zinc-900 rounded-2xl overflow-hidden">
          <div className="px-4 pt-4 pb-2">
            <p className="text-[10px] text-zinc-500 uppercase tracking-widest">
              {copy.workoutYourSetup}
            </p>
          </div>
          <div className="px-4 pb-2">
            <p className="text-[15px] font-semibold">{exerciseName}</p>
            <SetupRow
              label={flow.seat}
              value={setupState.seat}
              editLabel={flow.edit}
              saveLabel={flow.saveLabel}
              onEdit={(v) => updateSetup("seat", v)}
            />
            <SetupRow
              label={flow.backrest}
              value={setupState.backrest}
              editLabel={flow.edit}
              saveLabel={flow.saveLabel}
              onEdit={(v) => updateSetup("backrest", v)}
            />
            <SetupRow
              label={flow.footplate}
              value={setupState.footplate}
              editLabel={flow.edit}
              saveLabel={flow.saveLabel}
              onEdit={(v) => updateSetup("footplate", v)}
            />
          </div>
        </section>
      )}

      {/* Last time */}
      {lastSession && (
        <section className="bg-zinc-900 rounded-2xl px-4 py-4">
          <p className="text-[10px] text-zinc-500 uppercase tracking-widest mb-3">
            {copy.workoutLast}
          </p>
          <div className="flex items-baseline gap-4">
            <span className="text-2xl font-black text-white font-mono">
              {lastSession.weightKg} {copy.workoutUnit}
            </span>
            <span className="text-zinc-400 font-mono">
              {lastSession.reps.join(" · ")}
            </span>
          </div>
        </section>
      )}

      {/* Today */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <p className="text-[10px] text-zinc-500 uppercase tracking-widest">
            {copy.homeToday}
          </p>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-white font-semibold">
              {recommendation.recommendedWeightKg} {copy.workoutUnit}
            </span>
            <span className="text-xs text-zinc-500">
              {guide.recommended}{" "}
              {sets
                .map((s) => (s.reps !== null ? s.reps : `${s.target}+`))
                .join(" · ")}
            </span>
          </div>
        </div>

        {/* Progression hint */}
        <div
          className={`text-xs px-3 py-2 rounded-xl mb-3 ${
            recommendation.status === "increase_weight"
              ? "bg-emerald-950/60 text-emerald-300"
              : recommendation.status === "decrease_weight"
              ? "bg-red-950/60 text-red-300"
              : "bg-zinc-900 text-zinc-400"
          }`}
        >
          {progressionText(locale, recommendation.reason)}
        </div>

        {/* Set rows */}
        <div className="space-y-2">
          {sets.map((set, i) => (
            <SetRow
              key={set.setNumber}
              set={set}
              isActive={i === nextSetIdx}
              unit={copy.workoutUnit}
              repsLabel={copy.workoutReps}
              doneLabel={copy.workoutDone}
              onLog={(reps) => logSet(i, reps)}
            />
          ))}
        </div>

        {allDone && (
          <div className="mt-3 text-center text-emerald-400 text-sm font-semibold">
            {flow.allSetsDone}
          </div>
        )}
      </section>

      {/* Actions */}
      <div className="flex gap-2 mt-1">
        <button
          onClick={onSwap}
          className="flex-1 border border-zinc-700 text-zinc-400 text-sm font-medium rounded-xl py-3 hover:border-zinc-500 transition-colors"
        >
          {copy.workoutBusy}
        </button>
        <button
          onClick={onViewForm}
          className="flex-1 border border-zinc-700 text-zinc-400 text-sm font-medium rounded-xl py-3 hover:border-zinc-500 transition-colors"
        >
          {copy.workoutForm}
        </button>
      </div>
    </div>
  );
}
