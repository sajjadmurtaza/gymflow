"use client";

import { useEffect, useState } from "react";
import { useWallClock } from "@/components/shell/useWallClock";
import { barClass } from "@/components/shell/AppShell";
import { BreathingPhaseView } from "@/components/visuals/BreathingPhaseView";
import { DayPicture } from "@/components/visuals/DayPictures";
import { format } from "@/i18n";
import { useCopy } from "@/i18n/client";
import { lifeCopy, type LifeCopy } from "@/i18n/lifestyle";
import { beginMind, finishMind, mindMode, openMind, pauseMind, resumeMind, type MindSession } from "@/services/lifestyle";
import {
  BREATH_MODES,
  breathPattern,
  phaseClock,
  phaseColorToken,
  phaseFrame,
  phaseScale,
  phaseSeconds,
  type BreathMode,
} from "@/services/phases";
import { formatClock } from "@/services/timing";
import { StepRange } from "@/components/ui/StepRange";

const MIND_MINUTES_MIN = 1;
const MIND_MINUTES_MAX = 10;

function phaseName(id: string, copy: LifeCopy): string {
  if (id === "exhale") return copy.phaseExhale;
  if (id === "hold") return copy.phaseHold;
  return copy.phaseInhale;
}

function cueFor(mode: BreathMode, copy: LifeCopy): string {
  if (mode === "box_breathing") return copy.boxCue;
  if (mode === "belly_breathing") return copy.bellyCue;
  return copy.relaxCue;
}

export default function BreathePage() {
  const { locale } = useCopy();
  const copy = lifeCopy(locale);
  const [session, setSession] = useState<MindSession | null>(null);
  const [choice, setChoice] = useState<BreathMode>("relax_breathe");
  const [minutes, setMinutes] = useState(3);
  const live = Boolean(session && session.endedAt === undefined);
  const now = useWallClock(live, 100);
  const mode = session ? mindMode(session) : "relax_breathe";
  const pattern = breathPattern(mode);
  const frame = session ? phaseFrame(phaseClock(session), pattern.phases, now, true) : null;
  const paused = Boolean(session?.pausedAt);

  useEffect(() => {
    void openMind().then(async (open) => {
      if (!open) {
        setSession(null);
        return;
      }
      const next = breathPattern(mindMode(open));
      const picture = phaseFrame(phaseClock(open), next.phases, Date.now(), true);
      if (picture?.done && open.endedAt === undefined) {
        const endedAt = open.startedAt + open.durationSeconds * 1000 + (open.totalPausedMs ?? 0);
        await finishMind(open.id, endedAt);
        setSession({ ...open, endedAt });
        return;
      }
      setSession(open);
    });
  }, []);

  useEffect(() => {
    if (!session || session.endedAt || session.pausedAt || !frame?.done) return;
    const current = session;
    void finishMind(current.id).then(() => setSession({ ...current, endedAt: Date.now() }));
  }, [frame?.done, session]);

  const titles: Record<BreathMode, string> = {
    relax_breathe: copy.relaxTitle,
    box_breathing: copy.boxTitle,
    belly_breathing: copy.bellyTitle,
  };
  const leads: Record<BreathMode, string> = {
    relax_breathe: copy.relaxLead,
    box_breathing: copy.boxLead,
    belly_breathing: copy.bellyLead,
  };

  if (!session) {
    return (
      <main className="px-5 pb-24 pt-2">
        <p className="text-[13px] font-medium tracking-[0.14em] text-muted">{copy.mind}</p>
        <h1 className="mt-2 text-[32px] font-semibold">{titles[choice]}</h1>
        <DayPicture id="mind" className="mt-4 h-36 w-full rounded-[20px]" sizes="(min-width: 768px) 640px, calc(100vw - 40px)" quality={75} />
        <p className="mt-2 text-[15px] text-muted">{copy.breathNote}</p>
        <div className="mt-6 space-y-2">
          {BREATH_MODES.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={choice === item}
              onClick={() => setChoice(item)}
              className={`block w-full rounded-[20px] bg-surface p-5 text-left ${choice === item ? "ring-1 ring-lime" : ""}`}
            >
              <p className="text-[18px] font-semibold">{titles[item]}</p>
              <p className="mt-1 text-[15px] text-muted">{leads[item]}</p>
            </button>
          ))}
        </div>
        <StepRange
          label={copy.mind}
          value={minutes}
          min={MIND_MINUTES_MIN}
          max={MIND_MINUTES_MAX}
          step={1}
          display={format(copy.minutesShort, { count: minutes })}
          onChange={setMinutes}
        />
        <div className={`fixed bottom-24 left-1/2 z-20 -translate-x-1/2 px-5 lg:bottom-8 ${barClass}`}>
          <button
            type="button"
            onClick={() => void beginMind(choice, Date.now(), minutes * 60).then(setSession)}
            className="h-14 w-full rounded-[20px] bg-lime text-[17px] font-semibold text-graphite"
          >
            {copy.start}
          </button>
        </div>
      </main>
    );
  }

  const color = phaseColorToken(frame?.id ?? "inhale", paused);
  const scale = paused || !frame ? 1 : phaseScale(frame.motion, frame.phaseElapsedMs, frame.phaseDurationMs);
  const hold = frame?.motion === "hold" && !paused;

  return (
    <BreathingPhaseView
      kicker={copy.mind}
      title={titles[mode]}
      remaining={formatClock(Math.ceil((frame?.sessionRemainingMs ?? 0) / 1000))}
      remainingLabel={copy.left}
      phaseLabel={paused ? copy.pause : phaseName(frame?.id ?? "inhale", copy)}
      phaseCountdown={String(phaseSeconds(frame?.phaseRemainingMs ?? 0)).padStart(2, "0")}
      color={color}
      ringProgress={(frame?.phaseElapsedMs ?? 0) / Math.max(1, frame?.phaseDurationMs ?? 1)}
      scale={scale}
      paused={paused}
      pulsing={hold}
      cue={cueFor(mode, copy)}
      pauseLabel={session.endedAt ? undefined : paused ? copy.resume : copy.pause}
      endLabel={session.endedAt ? undefined : copy.endSession}
      doneLabel={session.endedAt ? copy.doneToday : undefined}
      onPause={
        session.endedAt
          ? undefined
          : () => {
              const current = session;
              if (current.pausedAt) {
                void resumeMind(current.id).then(() => openMind().then((open) => setSession(open ?? current)));
                return;
              }
              void pauseMind(current.id).then(() => setSession({ ...current, pausedAt: Date.now() }));
            }
      }
      onEnd={
        session.endedAt
          ? undefined
          : () => {
              const current = session;
              const openPause = current.pausedAt ? Math.max(0, now - current.pausedAt) : 0;
              void finishMind(current.id, now).then(() =>
                setSession({
                  ...current,
                  endedAt: now,
                  pausedAt: undefined,
                  totalPausedMs: (current.totalPausedMs ?? 0) + openPause,
                }),
              );
            }
      }
    />
  );
}
