export type PhaseMotion = "expand" | "hold" | "contract" | "active" | "rest";

export type TimedPhase = {
  id: string;
  durationMs: number;
  motion: PhaseMotion;
};

export type PhaseClock = {
  sessionStartedAt: number;
  durationMs: number;
  pausedAt?: number;
  totalPausedMs: number;
};

export type PhaseFrame = {
  phaseIndex: number;
  id: string;
  motion: PhaseMotion;
  phaseElapsedMs: number;
  phaseDurationMs: number;
  phaseRemainingMs: number;
  sessionRemainingMs: number;
  done: boolean;
};

export const BREATH_MODES = ["relax_breathe", "box_breathing", "belly_breathing"] as const;
export type BreathMode = (typeof BREATH_MODES)[number];

export const PLANK_ROUNDS = 3;
export const PLANK_HOLD_MS = 30_000;
export const PLANK_REST_MS = 30_000;

const RELAX_PHASES: readonly TimedPhase[] = [
  { id: "inhale", durationMs: 4_000, motion: "expand" },
  { id: "hold", durationMs: 2_000, motion: "hold" },
  { id: "exhale", durationMs: 6_000, motion: "contract" },
];

const BOX_PHASES: readonly TimedPhase[] = [
  { id: "inhale", durationMs: 4_000, motion: "expand" },
  { id: "hold", durationMs: 4_000, motion: "hold" },
  { id: "exhale", durationMs: 4_000, motion: "contract" },
  { id: "hold", durationMs: 4_000, motion: "hold" },
];

const BELLY_PHASES: readonly TimedPhase[] = [
  { id: "inhale", durationMs: 4_000, motion: "expand" },
  { id: "exhale", durationMs: 6_000, motion: "contract" },
];

const BREATH_PATTERNS: Record<BreathMode, { durationMs: number; phases: readonly TimedPhase[] }> = {
  relax_breathe: { durationMs: 180_000, phases: RELAX_PHASES },
  box_breathing: { durationMs: 240_000, phases: BOX_PHASES },
  belly_breathing: { durationMs: 300_000, phases: BELLY_PHASES },
};

export function isBreathMode(value: string | undefined): value is BreathMode {
  return BREATH_MODES.some((mode) => mode === value);
}

export function breathPattern(mode: BreathMode): { durationMs: number; phases: readonly TimedPhase[] } {
  return BREATH_PATTERNS[mode];
}

export function plankPhases(rounds = PLANK_ROUNDS, holdMs = PLANK_HOLD_MS, restMs = PLANK_REST_MS): TimedPhase[] {
  const count = Math.max(1, rounds);
  const phases: TimedPhase[] = [];
  for (let round = 0; round < count; round += 1) {
    const finalMs = Math.min(10_000, Math.max(0, holdMs));
    const leadMs = Math.max(0, holdMs) - finalMs;
    if (leadMs > 0) phases.push({ id: "active", durationMs: leadMs, motion: "active" });
    if (finalMs > 0) phases.push({ id: "final", durationMs: finalMs, motion: "active" });
    if (round < count - 1 && restMs > 0) phases.push({ id: "rest", durationMs: restMs, motion: "rest" });
  }
  return phases;
}

export function phaseListDuration(phases: readonly TimedPhase[]): number {
  return phases.reduce((sum, phase) => sum + phase.durationMs, 0);
}

export function phaseClock(input: {
  startedAt: number;
  durationSeconds: number;
  pausedAt?: number;
  totalPausedMs?: number;
}): PhaseClock {
  return {
    sessionStartedAt: input.startedAt,
    durationMs: input.durationSeconds * 1000,
    pausedAt: input.pausedAt,
    totalPausedMs: input.totalPausedMs ?? 0,
  };
}

export function effectiveElapsedMs(clock: PhaseClock, now: number): number {
  // A suspended browser keeps throwing away interval ticks. Pause time is stored, and the next paint reads the clock.
  const cursor = clock.pausedAt ?? now;
  return Math.max(0, cursor - clock.sessionStartedAt - clock.totalPausedMs);
}

export function pauseClock(clock: PhaseClock, now: number): PhaseClock {
  if (clock.pausedAt !== undefined) return clock;
  return { ...clock, pausedAt: now };
}

export function resumeClock(clock: PhaseClock, now: number): PhaseClock {
  if (clock.pausedAt === undefined) return clock;
  return {
    ...clock,
    pausedAt: undefined,
    totalPausedMs: clock.totalPausedMs + Math.max(0, now - clock.pausedAt),
  };
}

export function phaseFrame(clock: PhaseClock, phases: readonly TimedPhase[], now: number, repeat: boolean): PhaseFrame | null {
  if (phases.length === 0) return null;
  const cycle = phaseListDuration(phases);
  if (cycle <= 0) return null;
  const elapsed = effectiveElapsedMs(clock, now);
  const sessionRemainingMs = Math.max(0, clock.durationMs - elapsed);
  const finished = elapsed >= clock.durationMs || (!repeat && elapsed >= cycle);
  const into = finished ? cycle : repeat ? elapsed % cycle : elapsed;
  const last = phases.length - 1;
  let walked = 0;
  let chosen = phases[0]!;
  let chosenIndex = 0;
  let chosenElapsed = 0;
  for (let index = 0; index < phases.length; index += 1) {
    const phase = phases[index]!;
    if (index === last || into < walked + phase.durationMs) {
      chosen = phase;
      chosenIndex = index;
      chosenElapsed = Math.min(phase.durationMs, Math.max(0, into - walked));
      break;
    }
    walked += phase.durationMs;
  }
  return {
    phaseIndex: chosenIndex,
    id: chosen.id,
    motion: chosen.motion,
    phaseElapsedMs: finished ? chosen.durationMs : chosenElapsed,
    phaseDurationMs: chosen.durationMs,
    phaseRemainingMs: finished ? 0 : chosen.durationMs - chosenElapsed,
    sessionRemainingMs,
    done: finished,
  };
}

export function phaseSeconds(remainingMs: number): number {
  return Math.max(0, Math.ceil(remainingMs / 1000));
}

export function phaseScale(motion: PhaseMotion, elapsedMs: number, durationMs: number): number {
  const progress = durationMs <= 0 ? 1 : Math.min(1, Math.max(0, elapsedMs / durationMs));
  if (motion === "expand") return 0.65 + 0.35 * progress;
  if (motion === "contract") return 1 - 0.35 * progress;
  return 1;
}

export function phaseColorToken(id: string, paused: boolean): string {
  if (paused) return "var(--color-phase-paused)";
  if (id === "inhale" || id === "active") return "var(--color-phase-inhale)";
  if (id === "hold" || id === "final") return "var(--color-phase-hold)";
  if (id === "exhale" || id === "rest") return "var(--color-phase-exhale)";
  return "var(--color-phase-paused)";
}

export function plankRound(phases: readonly TimedPhase[], phaseIndex: number, rounds: number): { round: number; total: number } {
  const restsBefore = phases.slice(0, phaseIndex).filter((phase) => phase.id === "rest").length;
  return { round: Math.min(Math.max(1, rounds), restsBefore + 1), total: Math.max(1, rounds) };
}
