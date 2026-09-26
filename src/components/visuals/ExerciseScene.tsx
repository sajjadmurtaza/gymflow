import { getExercise } from "@/data/exercises/catalog";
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
  "bodyweight",
  "resistance_bands",
];

export function sceneForExercise(id: string): SceneKind {
  if (id.includes("fly") || id.includes("pec")) return "fly";
  if (id.includes("pulldown") || id === "pull_up") return "pulldown";
  if (id.includes("row")) return "row";
  if (id.includes("lateral")) return "raise";
  if (id.includes("shoulder") || id.includes("overhead_press") || id.includes("overhead_tricep")) return "shoulder";
  if (id.includes("curl")) return "curl";
  if (id.includes("tricep") || id.includes("dip") || id.includes("pushdown")) return "pushdown";
  if (id.includes("deadlift") || id.includes("romanian")) return "hinge";
  if (id.includes("squat") || id.includes("leg") || id.includes("hack")) return "legs";
  if (id.includes("dumbbell") || id.includes("barbell") || id === "pushup" || id.includes("cable_chest")) return "chest-free";
  return "chest-machine";
}

export function primaryEquipment(id: string): EquipmentId {
  if (id === "tricep_pushdown") return "tricep_pushdown";
  const gear = getExercise(id)?.equipment ?? [];
  return SPECIFIC.find((item) => gear.includes(item)) ?? gear[0] ?? "bench";
}

export function howKey(kind: SceneKind): "howChest" | "howBack" | "howShoulder" | "howLegs" | "howArms" | "howHinge" {
  if (kind === "pulldown" || kind === "row") return "howBack";
  if (kind === "shoulder" || kind === "raise") return "howShoulder";
  if (kind === "legs") return "howLegs";
  if (kind === "curl" || kind === "pushdown") return "howArms";
  if (kind === "hinge") return "howHinge";
  return "howChest";
}

export function ExerciseScene({ id, className = "aspect-[4/3] w-full object-cover" }: { id: string; className?: string }) {
  return <img src={equipmentPhoto(primaryEquipment(id))} alt="" className={`${className} rounded-[20px] object-cover`} />;
}
