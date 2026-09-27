"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ExerciseScene } from "@/components/visuals/ExerciseScene";
import { EXERCISES } from "@/data/exercises/catalog";
import { equipmentName, exerciseName, muscleName } from "@/i18n";
import { useCopy } from "@/i18n/client";
import { workoutPathForFocus } from "@/services/session-plan";
import { loadGym } from "@/services/storage";
import type { EquipmentId, MuscleId } from "@/types";

const FOCUSES: { id: string; muscles: MuscleId[] }[] = [
  { id: "chest", muscles: ["chest", "upper_chest", "lower_chest"] },
  { id: "back", muscles: ["lats", "upper_back"] },
  { id: "shoulders", muscles: ["front_delts", "side_delts", "rear_delts"] },
  { id: "arms", muscles: ["biceps", "triceps"] },
  { id: "legs", muscles: ["quads", "hamstrings", "glutes"] },
  { id: "core", muscles: ["abs", "obliques"] },
];

export default function ExercisesPage() {
  const { copy, guide, href, locale } = useCopy();
  const [focus, setFocus] = useState<string>("chest");
  const [owned, setOwned] = useState<EquipmentId[] | null>(null);
  const selected = FOCUSES.find((item) => item.id === focus) ?? FOCUSES[0]!;
  useEffect(() => {
    loadGym().then((gym) => setOwned(gym?.availableEquipment ?? []));
  }, []);
  const list = useMemo(() => {
    if (!owned) return [];
    const pool =
      focus === "all"
        ? EXERCISES
        : EXERCISES.filter((exercise) => exercise.primaryMuscles.some((muscle) => selected.muscles.includes(muscle)));
    return pool.filter((exercise) => exercise.equipment.every((item) => owned.includes(item)));
  }, [focus, owned, selected.muscles]);
  const label = (id: string) => (id === "core" ? guide.core : id === "all" ? copy.exercisesTitle : guide[id as "chest"]);

  return (
    <main className="px-5 pb-8 pt-12">
      <h1 className="text-[32px] font-semibold">{copy.navExercises}</h1>
      <p className="mt-2 text-[15px] text-muted">{guide.whatTrain}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {[...FOCUSES.map((item) => item.id), "all"].map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => setFocus(id)}
            className={`h-11 rounded-full px-4 text-[14px] font-semibold ${
              focus === id ? "bg-lime text-graphite" : "bg-surface text-ink"
            }`}
          >
            {label(id)}
          </button>
        ))}
      </div>
      <p className="mt-6 text-[13px] text-muted">{guide.availableAt}</p>
      <ul className="mt-3 space-y-2">
        {list.length === 0 && <p className="text-[15px] text-muted">{guide.emptyGym}</p>}
        {list.map((exercise) => (
          <li key={exercise.id} className="flex items-center gap-3 rounded-[14px] bg-surface p-3">
            <ExerciseScene id={exercise.id} className="h-16 w-24 shrink-0" />
            <div>
              <p className="text-[16px] font-semibold">{exerciseName(locale, exercise.id)}</p>
              <p className="text-[13px] text-muscle">
                {exercise.primaryMuscles.map((id) => muscleName(locale, id)).join(" · ")}
              </p>
              <p className="text-[13px] text-muted">
                {exercise.equipment.map((id) => equipmentName(locale, id)).join(" · ")}
              </p>
            </div>
          </li>
        ))}
      </ul>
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
