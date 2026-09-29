"use client";

import Image from "next/image";
import { useState } from "react";
import { getExercise } from "@/data/exercises/catalog";
import { exerciseName } from "@/i18n";
import { useCopy } from "@/i18n/client";
import { stateCopy } from "@/i18n/states";
import type { EquipmentId } from "@/types";
import { equipmentPhoto } from "./EquipmentIcon";

export type SceneKind =
  | "chest-machine"
  | "chest-free"
  | "pulldown"
  | "row"
  | "shoulder"
  | "raise"
  | "legs"
  | "curl"
  | "pushdown"
  | "hinge"
  | "fly";

const SPECIFIC: EquipmentId[] = [
  "chest_press_machine",
  "pec_deck",
  "lat_pulldown",
  "seated_row",
  "shoulder_press_machine",
  "leg_press",
  "hack_squat",
  "leg_extension",
  "leg_curl",
  "preacher_curl",
  "smith_machine",
  "cable_station",
  "pull_up_bar",
  "dip_bar",
  "kettlebell",
  "dumbbell",
  "barbell",
  "bench",
  "treadmill",
  "exercise_bike",
  "ab_crunch_machine",
  "back_extension",
  "bodyweight",
  "resistance_bands",
];

export function sceneForExercise(id: string): SceneKind {
  if (id.includes("fly") || id.includes("pec")) return "fly";
  if (id.includes("pulldown") || id === "pull_up" || id.includes("shrug") || id.includes("face_pull")) return "pulldown";
  if (id.includes("row") || id.includes("superman")) return "row";
  if (id.includes("lateral")) return "raise";
  if (id.includes("shoulder") || id.includes("overhead_press") || id.includes("overhead_tricep")) return "shoulder";
  if (id.includes("curl")) return "curl";
  if (id.includes("tricep") || id.includes("dip") || id.includes("pushdown")) return "pushdown";
  if (id.includes("deadlift") || id.includes("romanian") || id.includes("bridge")) return "hinge";
  if (id.includes("squat") || id.includes("leg") || id.includes("hack") || id.includes("calf")) return "legs";
  if (id.includes("dumbbell") || id.includes("barbell") || id.includes("pushup") || id.includes("cable_chest")) return "chest-free";
  return "chest-machine";
}

export function primaryEquipment(id: string): EquipmentId {
  if (id === "tricep_pushdown") return "tricep_pushdown";
  const gear = getExercise(id)?.equipment ?? [];
  return SPECIFIC.find((item) => gear.includes(item)) ?? gear[0] ?? "bench";
}

export function scenePhoto(id: string): { src: string; focus: string } {
  if (primaryEquipment(id) === "bodyweight") return { src: "/day/hero/home.webp", focus: "object-[center_42%]" };
  return { src: equipmentPhoto(primaryEquipment(id)), focus: "object-center" };
}

export function howKey(kind: SceneKind): "howChest" | "howBack" | "howShoulder" | "howLegs" | "howArms" | "howHinge" {
  if (kind === "pulldown" || kind === "row") return "howBack";
  if (kind === "shoulder" || kind === "raise") return "howShoulder";
  if (kind === "legs") return "howLegs";
  if (kind === "curl" || kind === "pushdown") return "howArms";
  if (kind === "hinge") return "howHinge";
  return "howChest";
}

export function ExerciseScene({
  id,
  className = "aspect-[4/3] w-full object-cover",
  flush = false,
  eager = false,
  sizes = "(min-width: 768px) 640px, calc(100vw - 40px)",
}: {
  id: string;
  className?: string;
  flush?: boolean;
  eager?: boolean;
  sizes?: string;
}) {
  const { guide, locale } = useCopy();
  const [failed, setFailed] = useState(false);
  const steps = guide[howKey(sceneForExercise(id))].split("|");
  if (failed || !getExercise(id)) {
    return (
      <div className={`${className} ${flush ? "" : "rounded-[20px]"} bg-elevated p-4`}>
        <p className="text-[15px] font-semibold">{stateCopy(locale).visualUnavailable}</p>
        <ul className="mt-3 space-y-2">
          {steps.map((step) => (
            <li key={step} className="text-[14px] text-muted">
              {step}
            </li>
          ))}
        </ul>
      </div>
    );
  }
  return (
    <span className={`relative block overflow-hidden ${flush ? "" : "rounded-[20px]"} ${className}`}>
      <Image
        src={scenePhoto(id).src}
        alt={exerciseName(locale, id)}
        fill
        sizes={sizes}
        quality={75}
        className={`object-cover ${scenePhoto(id).focus}`}
        loading={eager ? "eager" : "lazy"}
        onError={() => setFailed(true)}
      />
    </span>
  );
}
