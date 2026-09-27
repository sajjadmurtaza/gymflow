"use client";

import { EquipmentIcon } from "@/components/visuals/EquipmentIcon";
import { DayPicture } from "@/components/visuals/DayPictures";
import type { EquipmentId } from "@/types";

export function AdviceArt({ kind }: { kind: "upper" | "lower" | "stack" | "calm" | "week" }) {
  if (kind === "calm") return <DayPicture id="walk" className="h-full w-full" />;
  if (kind === "week") return <DayPicture id="walk" className="h-full w-full" />;
  const gear: EquipmentId = kind === "upper" ? "shoulder_press_machine" : kind === "lower" ? "leg_press" : "dumbbell";
  return <EquipmentIcon id={gear} className="h-full w-full" />;
}
