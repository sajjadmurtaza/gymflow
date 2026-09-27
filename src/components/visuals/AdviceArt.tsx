"use client";

import { EquipmentIcon } from "@/components/visuals/EquipmentIcon";
import { DayPicture } from "@/components/visuals/DayPictures";
import type { EquipmentId } from "@/types";

export function AdviceArt({
  kind,
  sizes = "64px",
  quality = 60,
}: {
  kind: "upper" | "lower" | "stack" | "calm" | "week";
  sizes?: string;
  quality?: 60 | 75;
}) {
  if (kind === "calm" || kind === "week") return <DayPicture id="walk" className="h-full w-full" sizes={sizes} quality={quality} />;
  const gear: EquipmentId = kind === "upper" ? "shoulder_press_machine" : kind === "lower" ? "leg_press" : "dumbbell";
  return <EquipmentIcon id={gear} className="h-full w-full" sizes={sizes} quality={quality} />;
}
