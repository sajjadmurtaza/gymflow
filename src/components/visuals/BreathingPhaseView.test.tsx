/** @vitest-environment jsdom */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BreathingPhaseView } from "@/components/visuals/BreathingPhaseView";

const view = {
  kicker: "Mind",
  title: "Relax & breathe",
  remaining: "02:42",
  remainingLabel: "Remaining",
  phaseLabel: "Inhale",
  phaseCountdown: "04",
  color: "var(--color-phase-inhale)",
  ringProgress: 0.25,
  scale: 0.8,
  paused: false,
  pulsing: false,
  cue: "Breathe slowly and comfortably.",
};

describe("breathing phase view", () => {
  afterEach(() => cleanup());

  it("shows the phase in words and lets the user pause or end", () => {
    const onPause = vi.fn();
    const onEnd = vi.fn();
    render(<BreathingPhaseView {...view} pauseLabel="Pause" endLabel="End" onPause={onPause} onEnd={onEnd} />);
    expect(screen.getByText("Inhale")).toBeTruthy();
    expect(screen.getByText("04")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Pause" }));
    fireEvent.click(screen.getByRole("button", { name: "End" }));
    expect(onPause).toHaveBeenCalledOnce();
    expect(onEnd).toHaveBeenCalledOnce();
  });

  it("drops the controls once the session is finished", () => {
    render(<BreathingPhaseView {...view} phaseLabel="Hold" paused pulsing doneLabel="Done for today" />);
    expect(screen.getByText("Hold")).toBeTruthy();
    expect(screen.getByText("Done for today")).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });
});
