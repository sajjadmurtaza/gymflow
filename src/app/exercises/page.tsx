"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { choiceClass, PageHeader } from "@/components/ui/chrome";
import { EXERCISES } from "@/data/exercises/catalog";
import { equipmentName, exerciseName, muscleName } from "@/i18n";
import { useCopy } from "@/i18n/client";
import { previousPerformance, workoutPathForFocus } from "@/services/session-plan";
import { teachCopy } from "@/i18n/teach";
import { loadGym, loadHistory, saveCustomExercise, STORED_NOTE_LIMIT } from "@/services/storage";
import type { CustomExercise, EquipmentId, MovementPattern, MuscleId, WorkoutSession } from "@/types";

const FOCUSES: { id: string; muscles: MuscleId[] }[] = [
  { id: "chest", muscles: ["chest", "upper_chest", "lower_chest"] },
  { id: "back", muscles: ["lats", "upper_back", "lower_back", "traps", "rhomboids"] },
  { id: "shoulders", muscles: ["front_delts", "side_delts", "rear_delts"] },
  { id: "arms", muscles: ["biceps", "triceps"] },
  { id: "legs", muscles: ["quads", "hamstrings", "glutes"] },
  { id: "core", muscles: ["abs", "obliques"] },
];

export default function ExercisesPage() {
  const { copy, guide, href, locale } = useCopy();
  const [focus, setFocus] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [customName, setCustomName] = useState("");
  const [allowPlans, setAllowPlans] = useState(false);
  const [customPattern, setCustomPattern] = useState<MovementPattern | "">("");
  const [customMuscle, setCustomMuscle] = useState<MuscleId | "">("");
  const [customGear, setCustomGear] = useState<EquipmentId | "">("");
  const [owned, setOwned] = useState<EquipmentId[] | null>(null);
  const [history, setHistory] = useState<WorkoutSession[]>([]);
  const selected = FOCUSES.find((item) => item.id === focus) ?? FOCUSES[0]!;
  useEffect(() => {
    Promise.all([loadGym(), loadHistory()]).then(([gym, past]) => {
      setOwned(gym?.availableEquipment ?? []);
      setHistory(past);
    });
  }, []);
  const list = useMemo(() => {
    if (!owned) return [];
    const needle = query.trim().toLowerCase();
    const pool = (focus === "all"
      ? EXERCISES
      : EXERCISES.filter((exercise) => exercise.primaryMuscles.some((muscle) => selected.muscles.includes(muscle)))
    ).filter((exercise) => !needle || exerciseName(locale, exercise.id).toLowerCase().includes(needle));
    return [...pool].sort((a, b) => {
      const aLoad = previousPerformance(history, a.id);
      const bLoad = previousPerformance(history, b.id);
      if (Boolean(aLoad) !== Boolean(bLoad)) return aLoad ? -1 : 1;
      const aWeight = aLoad?.sets.at(-1)?.weightKg ?? 0;
      const bWeight = bLoad?.sets.at(-1)?.weightKg ?? 0;
      if (aLoad && bLoad && aWeight !== bWeight) return bWeight - aWeight;
      return exerciseName(locale, a.id).localeCompare(exerciseName(locale, b.id));
    });
  }, [focus, history, locale, owned, query, selected.muscles]);
  const label = (id: string) => (id === "core" ? guide.core : id === "all" ? copy.exercisesTitle : guide[id as "chest"]);

  return (
    <main className="px-5 pb-4 pt-2">
      <PageHeader title={copy.navExercises} subtitle={guide.whatTrain} />
      <div className="mt-4 flex flex-wrap gap-2">
        {[...FOCUSES.map((item) => item.id), "all"].map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => setFocus(id)}
            className={`h-11 rounded-full px-4 text-[14px] font-semibold ${choiceClass(focus === id)}`}
          >
            {label(id)}
          </button>
        ))}
      </div>
      <input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={teachCopy(locale).search}
        className="mt-4 h-12 w-full rounded-[14px] bg-surface px-4 text-[16px] text-ink placeholder:text-muted"
      />
      <p className="mt-6 text-[13px] text-muted">{guide.availableAt}</p>
      <ul className="mt-3 space-y-2 md:grid md:grid-cols-2 md:gap-3 md:space-y-0">
        {list.length === 0 && <p className="text-[15px] text-muted">{guide.emptyGym}</p>}
        {list.map((exercise) => {
          const last = previousPerformance(history, exercise.id);
          const peak = last ? Math.max(...last.sets.map((item) => item.weightKg)) : 0;
          return (
          <li key={exercise.id} className="rounded-[14px] bg-surface p-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[16px] font-semibold">{exerciseName(locale, exercise.id)}</p>
                <p className="text-[13px] text-muscle">
                  {exercise.primaryMuscles.map((id) => muscleName(locale, id)).join(" · ")}
                </p>
                <p className="text-[13px] text-muted">
                  {exercise.equipment.map((id) => equipmentName(locale, id)).join(" · ")}
                </p>
                {exercise.instructions?.setup[0] || exercise.formCues?.[0] ? (
                  <p className="mt-1 text-[13px] text-muted">{exercise.instructions?.setup[0] ?? exercise.formCues?.[0]}</p>
                ) : null}
                {exercise.sideTracking === "per_side" || exercise.trackingSide === "both" ? <p className="mt-1 text-[13px] text-muted">{teachCopy(locale).perSide}</p> : null}
                <p className="mt-1 text-[12px] uppercase tracking-[0.12em] text-muted">
                  {exercise.contentStatus === "reviewed" && exercise.instructions ? teachCopy(locale).detailedGuide : teachCopy(locale).basicGuide}
                </p>
              </div>
              <p className="shrink-0 text-right">
                <span className="block text-[11px] uppercase tracking-[0.12em] text-muted">{copy.workoutLast}</span>
                <span className="mt-1 block text-[18px] font-semibold tabular-nums text-lime">
                  {peak > 0 ? peak : "—"}
                </span>
                <span className="block text-[12px] text-muted">
                  {peak > 0
                    ? `${peak} ${copy.workoutUnit}${exercise.loadMeaning === "per_side" ? ` ${teachCopy(locale).perSideMark}` : ""}`
                    : copy.workoutUnit}
                </span>
                {last ? (
                  <span className="block text-[12px] text-muted">
                    {last.at.toLocaleDateString(locale, { month: "short", day: "numeric" })}
                  </span>
                ) : null}
              </p>
            </div>
          </li>
          );
        })}
      </ul>
      <form
        className="mt-6 rounded-[16px] bg-surface p-4"
        onSubmit={(event) => {
          event.preventDefault();
          const name = customName.trim();
          if (!name) return;
          const ready = Boolean(allowPlans && customPattern && customMuscle && customGear);
          if (allowPlans && !ready) return;
          const custom: CustomExercise = {
            id: `custom_${crypto.randomUUID()}`,
            name,
            source: "custom",
            movementPattern: ready && customPattern ? customPattern : null,
            primaryMuscles: ready && customMuscle ? [customMuscle] : [],
            equipment: ready && customGear ? [customGear] : [],
            trackingType: "weight_reps",
            allowInPlans: ready,
            createdAt: new Date(),
          };
          void saveCustomExercise(custom).then(() => setCustomName(""));
        }}
      >
        <p className="text-[13px] text-muted">{teachCopy(locale).addCustom}</p>
        <input
          value={customName}
          maxLength={STORED_NOTE_LIMIT}
          onChange={(event) => setCustomName(event.target.value.slice(0, STORED_NOTE_LIMIT))}
          placeholder={teachCopy(locale).customName}
          className="mt-3 h-12 w-full rounded-[14px] bg-elevated px-4 text-[16px] text-ink"
        />
        {allowPlans ? (
          <div className="mt-3 grid gap-2">
            <p className="text-[13px] text-muted">{teachCopy(locale).needCustom}</p>
            <select value={customPattern} onChange={(event) => setCustomPattern(event.target.value as MovementPattern | "")} className="h-12 rounded-[14px] bg-elevated px-3">
              <option value="">{teachCopy(locale).movement}</option>
              {(["horizontal_pull", "vertical_pull", "horizontal_push", "vertical_push", "squat", "hinge", "isolation_pull", "isolation_push", "core"] as const).map((pattern) => (
                <option key={pattern} value={pattern}>{pattern.replaceAll("_", " ")}</option>
              ))}
            </select>
            <select value={customMuscle} onChange={(event) => setCustomMuscle(event.target.value as MuscleId | "")} className="h-12 rounded-[14px] bg-elevated px-3">
              <option value="">{teachCopy(locale).muscle}</option>
              {(["lats", "upper_back", "chest", "quads", "hamstrings", "glutes", "side_delts", "biceps", "triceps", "abs"] as const).map((muscle) => (
                <option key={muscle} value={muscle}>{muscleName(locale, muscle)}</option>
              ))}
            </select>
            <select value={customGear} onChange={(event) => setCustomGear(event.target.value as EquipmentId | "")} className="h-12 rounded-[14px] bg-elevated px-3">
              <option value="">{teachCopy(locale).equipment}</option>
              {(owned ?? []).map((id) => (
                <option key={id} value={id}>{equipmentName(locale, id)}</option>
              ))}
            </select>
          </div>
        ) : null}
        <label className="mt-3 flex items-center gap-2 text-[14px]">
          <input type="checkbox" checked={allowPlans} onChange={(event) => setAllowPlans(event.target.checked)} />
          {teachCopy(locale).allowInPlans}
        </label>
        <button type="submit" className="mt-3 h-12 w-full rounded-[14px] bg-lime text-[15px] font-semibold text-graphite">
          {teachCopy(locale).addCustom}
        </button>
      </form>
      {owned && owned.length > 0 && list.length > 0 ? (
        <Link href={href(workoutPathForFocus(focus === "all" ? "full" : focus))} className="mt-6 flex h-14 items-center justify-center rounded-[20px] bg-lime text-[17px] font-semibold text-graphite">
          {guide.startThis}
        </Link>
      ) : owned ? (
        <Link href={href("/gym")} className="mt-6 flex h-14 items-center justify-center rounded-[20px] bg-lime text-[17px] font-semibold text-graphite">
          {guide.openGym}
        </Link>
      ) : null}
    </main>
  );
}
