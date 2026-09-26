"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { SwapExerciseSheet } from "@/components/workout/SwapExerciseSheet";
import { BodyFigure, regionForExercise } from "@/components/exercise/BodyFigure";
import { getExercise } from "@/data/exercises/catalog";
import type { EquipmentId, ProgressionRecommendation } from "@/types";

const EQUIPMENT: EquipmentId[] = [
  "dumbbell", "barbell", "bench", "cable_station", "smith_machine",
  "leg_press", "chest_press_machine", "lat_pulldown", "pull_up_bar", "bodyweight",
];

interface ActiveExercise {
  id: string;
  name: string;
  muscles: string;
  sets: number;
  restSeconds: number;
  last?: { weightKg: number; reps: number[] };
  recommendation: ProgressionRecommendation;
  setup: { seat: string; back: string; feet: string };
}

const SESSION: ActiveExercise[] = [
  {
    id: "machine_chest_press",
    name: "Machine Chest Press",
    muscles: "Chest · Triceps",
    sets: 3,
    restSeconds: 90,
    last: { weightKg: 62.5, reps: [12, 11, 10] },
    recommendation: {
      exerciseId: "machine_chest_press",
      status: "increase_weight",
      recommendedWeightKg: 65,
      recommendedRepRange: { min: 8, max: 12 },
      reason: "Hit the top of the range",
      basedOnSessionId: "prev",
    },
    setup: { seat: "4", back: "2", feet: "Flat and stable" },
  },
  {
    id: "lat_pulldown",
    name: "Lat Pulldown",
    muscles: "Lats · Biceps",
    sets: 3,
    restSeconds: 90,
    last: { weightKg: 55, reps: [10, 10, 9] },
    recommendation: {
      exerciseId: "lat_pulldown",
      status: "maintain_weight",
      recommendedWeightKg: 55,
      recommendedRepRange: { min: 8, max: 12 },
      reason: "Build the last set before adding load",
      basedOnSessionId: "prev",
    },
    setup: { seat: "3", back: "Pad", feet: "Flat" },
  },
  {
    id: "lateral_raise",
    name: "Lateral Raise",
    muscles: "Side delts",
    sets: 3,
    restSeconds: 60,
    last: { weightKg: 10, reps: [15, 14, 14] },
    recommendation: {
      exerciseId: "lateral_raise",
      status: "increase_weight",
      recommendedWeightKg: 12,
      recommendedRepRange: { min: 12, max: 20 },
      reason: "Ready to increase",
      basedOnSessionId: "prev",
    },
    setup: { seat: "—", back: "—", feet: "Stable stance" },
  },
  {
    id: "tricep_pushdown",
    name: "Tricep Pushdown",
    muscles: "Triceps",
    sets: 3,
    restSeconds: 60,
    last: { weightKg: 30, reps: [12, 10, 8] },
    recommendation: {
      exerciseId: "tricep_pushdown",
      status: "maintain_weight",
      recommendedWeightKg: 30,
      recommendedRepRange: { min: 10, max: 15 },
      reason: "Hold the weight and add reps",
      basedOnSessionId: "prev",
    },
    setup: { seat: "—", back: "Upright", feet: "Flat" },
  },
];

type Tab = "movement" | "muscles" | "setup";

function Stepper({
  label,
  value,
  suffix,
  onChange,
}: {
  label: string;
  value: number;
  suffix?: string;
  onChange: (next: number) => void;
}) {
  return (
    <div className="flex flex-1 flex-col items-center">
      <p className="text-[13px] font-medium text-muted">{label}</p>
      <button
        type="button"
        className="mt-3 flex h-11 w-11 items-center justify-center rounded-[14px] bg-elevated text-xl text-ink"
        onClick={() => onChange(Math.max(0, value - (suffix === "kg" ? 2.5 : 1)))}
      >
        −
      </button>
      <p className="mt-2 text-4xl font-semibold tabular-nums">{value}</p>
      {suffix && <p className="text-[13px] text-muted">{suffix}</p>}
      <button
        type="button"
        className="mt-2 flex h-11 w-11 items-center justify-center rounded-[14px] bg-elevated text-xl text-ink"
        onClick={() => onChange(value + (suffix === "kg" ? 2.5 : 1))}
      >
        +
      </button>
    </div>
  );
}

export default function WorkoutPage() {
  const router = useRouter();
  const [exercises, setExercises] = useState(SESSION);
  const [index, setIndex] = useState(0);
  const [tab, setTab] = useState<Tab>("movement");
  const [logged, setLogged] = useState<number[][]>([]);
  const [weight, setWeight] = useState(SESSION[0]!.recommendation.recommendedWeightKg);
  const [reps, setReps] = useState(10);
  const [restLeft, setRestLeft] = useState<number | null>(null);
  const [showSwap, setShowSwap] = useState(false);
  const [finished, setFinished] = useState(false);
  const [startedAt] = useState(() => Date.now());

  const exercise = exercises[index]!;
  const catalog = getExercise(exercise.id);
  const doneSets = logged[index]?.length ?? 0;

  useEffect(() => {
    if (restLeft === null || restLeft <= 0) return;
    const timer = window.setTimeout(() => setRestLeft((n) => (n === null ? null : n - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [restLeft]);

  useEffect(() => {
    if (restLeft === 0) setRestLeft(null);
  }, [restLeft]);

  function loadExercise(nextIndex: number, list = exercises) {
    const next = list[nextIndex]!;
    setIndex(nextIndex);
    setWeight(next.recommendation.recommendedWeightKg);
    setReps(next.recommendation.recommendedRepRange.min);
    setTab("movement");
    setRestLeft(null);
  }

  function completeSet() {
    const nextLogged = logged.map((row) => [...row]);
    nextLogged[index] = [...(nextLogged[index] ?? []), reps];
    setLogged(nextLogged);
    if (nextLogged[index]!.length >= exercise.sets) {
      if (index === exercises.length - 1) setFinished(true);
      else loadExercise(index + 1);
      return;
    }
    setRestLeft(exercise.restSeconds);
  }

  function swapTo(id: string) {
    const name = id.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    const next = exercises.map((item, i) =>
      i === index ? { ...item, id, name, muscles: "Same pattern", last: undefined } : item
    );
    setExercises(next);
    setShowSwap(false);
    loadExercise(index, next);
  }

  if (finished) {
    const minutes = Math.max(1, Math.round((Date.now() - startedAt) / 60000));
    return (
      <main className="flex min-h-screen flex-col px-5 pb-10 pt-16">
        <div className="mx-auto mt-10 flex h-16 w-16 items-center justify-center rounded-full bg-lime text-3xl text-graphite">
          ✓
        </div>
        <p className="mt-8 text-center text-[13px] font-medium tracking-[0.16em] text-muted">
          WORKOUT COMPLETE
        </p>
        <h1 className="mt-2 text-center text-[32px] font-semibold">Upper A</h1>
        <p className="mt-8 text-center text-5xl font-semibold tabular-nums">{minutes}</p>
        <p className="text-center text-[13px] tracking-[0.14em] text-muted">MINUTES</p>
        <p className="mt-6 text-center text-muted">
          {exercises.reduce((n, _e, i) => n + (logged[i]?.length ?? 0), 0)} sets · {exercises.length} exercises
        </p>
        <section className="mt-10 rounded-[20px] bg-surface p-5">
          <p className="text-[13px] font-medium tracking-[0.14em] text-lime">NEW BEST</p>
          <p className="mt-3 text-[22px] font-semibold">Machine Chest Press</p>
          <p className="mt-2 text-3xl font-semibold tabular-nums">65 kg × 10</p>
          <p className="mt-2 text-muted">Previous 62.5 kg × 10</p>
        </section>
        <button
          type="button"
          onClick={() => router.push("/")}
          className="mt-auto h-14 rounded-[20px] bg-lime text-[17px] font-semibold text-graphite"
        >
          Done
        </button>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-5 pb-8 pt-6">
      {showSwap && (
        <SwapExerciseSheet
          exerciseId={exercise.id}
          exerciseName={exercise.name}
          availableEquipment={EQUIPMENT}
          gymName="Main Gym"
          onSelect={swapTo}
          onDismiss={() => setShowSwap(false)}
        />
      )}

      <header className="flex items-center justify-between">
        <button type="button" onClick={() => router.push("/")} className="text-2xl text-ink">
          ‹
        </button>
        <p className="text-[17px] font-semibold">Upper A</p>
        <p className="text-[15px] text-muted">
          {index + 1} / {exercises.length}
        </p>
      </header>
      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-elevated">
        <div
          className="h-full bg-lime"
          style={{ width: `${((index + doneSets / exercise.sets) / exercises.length) * 100}%` }}
        />
      </div>

      <h1 className="mt-6 text-[22px] font-semibold uppercase tracking-wide">{exercise.name}</h1>
      <p className="mt-1 text-[15px] text-muscle">{exercise.muscles}</p>

      <div className="mt-4 rounded-[20px] bg-surface px-4 py-3">
        <BodyFigure region={regionForExercise(exercise.id)} />
      </div>

      <div className="mt-4 grid grid-cols-3 border-b border-line text-center text-[15px]">
        {(["movement", "muscles", "setup"] as const).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setTab(item)}
            className={`h-11 capitalize ${tab === item ? "border-b-2 border-lime text-ink" : "text-muted"}`}
          >
            {item}
          </button>
        ))}
      </div>

      {tab === "movement" && (
        <div className="mt-5 space-y-4">
          {exercise.last && (
            <div>
              <p className="text-[13px] font-medium tracking-[0.12em] text-muted">LAST TIME</p>
              <p className="mt-1 text-[28px] font-semibold tabular-nums">
                {exercise.last.weightKg} kg
                <span className="ml-3 text-[17px] text-muted">{exercise.last.reps.join(" · ")}</span>
              </p>
            </div>
          )}
          <div>
            <p className="text-[13px] font-medium tracking-[0.12em] text-muted">TODAY&apos;S TARGET</p>
            <p className="mt-1 text-[28px] font-semibold tabular-nums text-lime">
              {exercise.recommendation.recommendedWeightKg} kg
              <span className="ml-3 text-[17px] text-ink">
                {exercise.recommendation.recommendedRepRange.min}–{exercise.recommendation.recommendedRepRange.max}
              </span>
            </p>
          </div>
        </div>
      )}

      {tab === "muscles" && (
        <div className="mt-5 space-y-3 text-[15px]">
          <p><span className="text-muscle">●●●</span> {catalog?.primaryMuscles.join(", ").replaceAll("_", " ")}</p>
          <p className="text-muscle-soft">
            ●● {catalog?.secondaryMuscles.join(", ").replaceAll("_", " ") || "Supporting muscles"}
          </p>
        </div>
      )}

      {tab === "setup" && (
        <div className="mt-5 space-y-4 text-[15px]">
          {(catalog?.setupInstructions ?? ["Set the machine before the first rep."]).map((line, i) => (
            <p key={line}><span className="text-muted">{i + 1}</span> {line}</p>
          ))}
          <div className="rounded-[14px] bg-surface p-4">
            <p className="text-[13px] tracking-[0.12em] text-lime">YOUR SETUP</p>
            <p className="mt-2">Seat {exercise.setup.seat} · Backrest {exercise.setup.back}</p>
          </div>
        </div>
      )}

      {restLeft !== null && restLeft > 0 ? (
        <section className="mt-8 text-center">
          <p className="text-[13px] tracking-[0.16em] text-ok">SET {doneSets} COMPLETE</p>
          <p className="mt-4 text-[13px] text-muted">REST</p>
          <p className="text-6xl font-semibold tabular-nums">
            {String(Math.floor(restLeft / 60)).padStart(2, "0")}:{String(restLeft % 60).padStart(2, "0")}
          </p>
          <p className="mt-3 text-muted">
            Next {weight} kg × {exercise.recommendation.recommendedRepRange.min}–{exercise.recommendation.recommendedRepRange.max}
          </p>
          <div className="mt-6 flex justify-center gap-8">
            <button type="button" className="text-ink" onClick={() => setRestLeft((n) => (n ?? 0) + 30)}>
              +30 sec
            </button>
            <button type="button" className="text-muted" onClick={() => setRestLeft(null)}>
              Skip
            </button>
          </div>
        </section>
      ) : (
        <>
          <div className="mt-8 flex justify-center gap-10">
            <Stepper label="WEIGHT" value={weight} suffix="kg" onChange={setWeight} />
            <Stepper label="REPS" value={reps} onChange={setReps} />
          </div>
          <button
            type="button"
            onClick={completeSet}
            className="mt-8 h-14 w-full rounded-[20px] bg-lime text-[17px] font-semibold text-graphite"
          >
            Complete set
          </button>
          <div className="mt-4 grid grid-cols-2 gap-3 text-[15px] text-muted">
            <button type="button" onClick={() => setTab("movement")} className="h-12">
              Form
            </button>
            <button type="button" onClick={() => setShowSwap(true)} className="h-12">
              Machine busy
            </button>
          </div>
        </>
      )}
    </main>
  );
}
