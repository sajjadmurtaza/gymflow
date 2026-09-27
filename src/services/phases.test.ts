import { describe, expect, it } from "vitest";
import {
  breathPattern,
  effectiveElapsedMs,
  isBreathMode,
  pauseClock,
  phaseClock,
  phaseColorToken,
  phaseFrame,
  phaseListDuration,
  phaseScale,
  phaseSeconds,
  plankPhases,
  plankRound,
  resumeClock,
} from "@/services/phases";

describe("guided phase clock", () => {
  const start = 1_000_000;

  it("walks the 4 / 2 / 6 cycle from timestamps and repeats without drift", () => {
    const pattern = breathPattern("relax_breathe");
    const clock = phaseClock({ startedAt: start, durationSeconds: 180 });
    expect(phaseClock({ startedAt: start, durationSeconds: 180 }).totalPausedMs).toBe(0);
    expect(phaseFrame(clock, pattern.phases, start, true)?.id).toBe("inhale");
    expect(phaseFrame(clock, pattern.phases, start + 3_999, true)?.id).toBe("inhale");
    const hold = phaseFrame(clock, pattern.phases, start + 4_000, true);
    expect(hold?.id).toBe("hold");
    expect(hold?.motion).toBe("hold");
    expect(phaseFrame(clock, pattern.phases, start + 7_000, true)?.id).toBe("exhale");
    expect(phaseFrame(clock, pattern.phases, start + 12_000, true)?.id).toBe("inhale");
    const done = phaseFrame(clock, pattern.phases, start + 180_000, true);
    expect(done?.done).toBe(true);
    expect(done?.sessionRemainingMs).toBe(0);
    expect(phaseFrame(clock, [], start, true)).toBeNull();
    expect(phaseFrame(clock, [{ id: "hold", durationMs: 0, motion: "hold" }], start, true)).toBeNull();
    expect(phaseSeconds(4_000)).toBe(4);
    expect(phaseSeconds(1)).toBe(1);
    expect(phaseSeconds(0)).toBe(0);
  });

  it("freezes while paused and continues from the same phase", () => {
    const pattern = breathPattern("box_breathing");
    const clock = phaseClock({ startedAt: start, durationSeconds: 240, totalPausedMs: 0 });
    const paused = pauseClock(clock, start + 5_000);
    expect(pauseClock(paused, start + 9_000)).toBe(paused);
    expect(effectiveElapsedMs(paused, start + 9_000)).toBe(5_000);
    expect(phaseFrame(paused, pattern.phases, start + 9_000, true)?.id).toBe("hold");
    const resumed = resumeClock(paused, start + 9_000);
    expect(resumeClock(clock, start + 9_000)).toBe(clock);
    expect(resumed.totalPausedMs).toBe(4_000);
    expect(resumeClock({ ...paused, pausedAt: start + 12_000 }, start + 9_000).totalPausedMs).toBe(0);
    expect(phaseFrame(resumed, pattern.phases, start + 9_000, true)?.id).toBe("hold");
    expect(effectiveElapsedMs(clock, start - 50)).toBe(0);
  });

  it("keeps belly breathing to inhale and exhale, and stops a linear plank", () => {
    const belly = breathPattern("belly_breathing");
    expect(belly.phases.map((phase) => phase.id)).toEqual(["inhale", "exhale"]);
    expect(isBreathMode("relax_breathe")).toBe(true);
    expect(isBreathMode("pursed")).toBe(false);
    expect(isBreathMode(undefined)).toBe(false);
    const plank = plankPhases();
    expect(plank.filter((phase) => phase.id === "rest")).toHaveLength(2);
    expect(plankPhases(1, 8_000, 0).map((phase) => phase.id)).toEqual(["final"]);
    expect(plankPhases(0, 0, 0)).toEqual([]);
    const clock = phaseClock({ startedAt: start, durationSeconds: phaseListDuration(plank) / 1000 });
    const mid = phaseFrame(clock, plank, start + 25_000, false);
    expect(mid?.id).toBe("final");
    const round = plankRound(plank, mid?.phaseIndex ?? 0, 3);
    expect(round).toEqual({ round: 1, total: 3 });
    expect(plankRound(plank, plank.length - 1, 0).round).toBe(1);
    const finished = phaseFrame(clock, plank, start + phaseListDuration(plank), false);
    expect(finished?.done).toBe(true);
    expect(finished?.id).toBe("final");
  });

  it("maps motion to a size and a color token that is not the only signal", () => {
    expect(phaseScale("expand", 0, 4_000)).toBeCloseTo(0.65);
    expect(phaseScale("expand", 4_000, 4_000)).toBeCloseTo(1);
    expect(phaseScale("contract", 0, 6_000)).toBeCloseTo(1);
    expect(phaseScale("contract", 6_000, 6_000)).toBeCloseTo(0.65);
    expect(phaseScale("hold", 1_000, 0)).toBe(1);
    expect(phaseScale("active", 100, 100)).toBe(1);
    expect(phaseColorToken("inhale", false)).toBe("var(--color-phase-inhale)");
    expect(phaseColorToken("active", false)).toBe("var(--color-phase-inhale)");
    expect(phaseColorToken("hold", false)).toBe("var(--color-phase-hold)");
    expect(phaseColorToken("final", false)).toBe("var(--color-phase-hold)");
    expect(phaseColorToken("exhale", false)).toBe("var(--color-phase-exhale)");
    expect(phaseColorToken("rest", false)).toBe("var(--color-phase-exhale)");
    expect(phaseColorToken("inhale", true)).toBe("var(--color-phase-paused)");
    expect(phaseColorToken("other", false)).toBe("var(--color-phase-paused)");
  });
});
