import type { RepRange } from "@/types";

export interface PlannedSlot {
  exerciseId: string;
  sets: number;
  repRange: RepRange;
  restSeconds: number;
}

export function restRemaining(startedAt: number | null, durationSeconds: number, now: number): number | null {
  if (startedAt === null) return null;
  return Math.max(0, durationSeconds - Math.floor((now - startedAt) / 1000));
}

export function elapsedSeconds(startedAt: number, now: number): number {
  return Math.floor(elapsedMs(startedAt, now) / 1000);
}

/** Elapsed time with a pause held still. While paused, `pausedAt` is the clock. */
export function heldElapsedMs(
  startedAt: number,
  now: number,
  hold?: { pausedAt?: number; totalPausedMs?: number },
): number {
  const cursor = hold?.pausedAt ?? now;
  return Math.max(0, cursor - startedAt - (hold?.totalPausedMs ?? 0));
}

/** Time already passed. The caller supplies Date.now(); this function does not create it. */
export function elapsedMs(startedAt: number, now: number): number {
  return Math.max(0, now - startedAt);
}

/** Time left until an absolute end. A ticker may repaint, but it is not the clock. */
export function remainingMs(endsAt: number, now: number): number {
  return Math.max(0, endsAt - now);
}

export function formatClock(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

/** Rough minutes left: unfinished sets, their rest, and a short move to the next exercise. */
export function remainingMinutes(
  slots: PlannedSlot[],
  exerciseIndex: number,
  completedSetsOnCurrent: number,
  restLeftSeconds: number,
): number {
  let seconds = restLeftSeconds;
  slots.forEach((slot, index) => {
    if (index < exerciseIndex) return;
    const done = index === exerciseIndex ? completedSetsOnCurrent : 0;
    const setsLeft = Math.max(0, slot.sets - done);
    seconds += setsLeft * (40 + slot.restSeconds);
    if (index < slots.length - 1 && setsLeft > 0) seconds += 20;
  });
  return Math.max(1, Math.round(seconds / 60));
}

export function weightStep(exerciseId: string): number {
  if (exerciseId.includes("dumbbell") || exerciseId.includes("kettlebell")) return 2;
  if (
    exerciseId.includes("machine") ||
    exerciseId.includes("press") ||
    exerciseId.includes("pulldown") ||
    exerciseId.includes("leg_") ||
    exerciseId.includes("hack") ||
    exerciseId.includes("pec") ||
    exerciseId.includes("cable")
  ) {
    return 5;
  }
  return 2.5;
}

export function starterWeightKg(exerciseId: string): number {
  if (exerciseId.includes("dumbbell") || exerciseId.includes("lateral") || exerciseId.includes("curl")) return 6;
  if (exerciseId.includes("barbell") || exerciseId.includes("squat") || exerciseId.includes("deadlift")) return 20;
  if (exerciseId === "pushup" || exerciseId === "pull_up" || exerciseId === "dips") return 0;
  if (exerciseId === "treadmill_walk" || exerciseId === "bike_cycle" || exerciseId === "back_extension_raise") return 0;
  return 15;
}
