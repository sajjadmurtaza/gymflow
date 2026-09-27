"use client";

import { useEffect, useState } from "react";
import { useWallClock } from "@/components/shell/useWallClock";
import { format } from "@/i18n";
import { useCopy } from "@/i18n/client";
import { lifeCopy } from "@/i18n/lifestyle";
import { moveCopyKey, moveForTraining, moveVisual, planByKind, pointPercent, sessionLeft, trainingFocus, type MoveKind, type MovePlan } from "@/services/day";
import { getExercise } from "@/data/exercises/catalog";
import { DayPicture } from "@/components/visuals/DayPictures";
import { EquipmentIcon } from "@/components/visuals/EquipmentIcon";
import { FlowRing } from "@/components/visuals/FlowRing";
import { beginMove, finishMove, formatDuration, openMove, pauseMove, resumeMove, type MovementSession } from "@/services/lifestyle";
import { phaseClock, phaseColorToken, phaseFrame, phaseListDuration, phaseSeconds, plankPhases, plankRound, PLANK_ROUNDS } from "@/services/phases";
import { completedToday } from "@/services/recommendations";
import { loadHistory, loadProfile, loadProgram, mondayIndex } from "@/services/storage";
import { formatClock, heldElapsedMs } from "@/services/timing";

export default function MovePage() {
  return <MoveScreen plank={false} />;
}

export function MoveScreen({ plank }: { plank: boolean }) {
  const { locale } = useCopy();
  const copy = lifeCopy(locale);
  const [session, setSession] = useState<MovementSession | null>(null);
  const [plan, setPlan] = useState<MovePlan | null>(null);
  const live = Boolean(session && session.endedAt === undefined);
  const now = useWallClock(live, session?.rounds ? 100 : 1000);
  const activePlan = session ? planByKind(session.kind) : plan;
  const hold = session ? { pausedAt: session.pausedAt, totalPausedMs: session.totalPausedMs } : undefined;
  const left = session && activePlan ? sessionLeft(session.startedAt, session.durationSeconds, now, hold) : (activePlan?.seconds ?? 0) * 1000;
  const tracked = session ? heldElapsedMs(session.startedAt, session.endedAt ?? now, hold) : 0;
  const sessionPercent = !session ? 0 : session.endedAt ? 100 : pointPercent(tracked, session.durationSeconds * 1000);

  useEffect(() => {
    void Promise.all([openMove(), loadProgram(), loadHistory(), loadProfile()]).then(async ([open, program, history, saved]) => {
      const today = program?.days.find((day) => day.dayOfWeek === mondayIndex()) ?? null;
      const muscles = today?.exercises.flatMap((slot) => getExercise(slot.exerciseId)?.primaryMuscles ?? []) ?? [];
      const nextPlan = moveForTraining(trainingFocus(muscles, completedToday(history), Boolean(today)), new Date(), saved?.activity);
      setPlan(open ? planByKind(open.kind) : nextPlan);
      const timedOut = open?.rounds
        ? phaseFrame(phaseClock(open), plankPhases(open.rounds), Date.now(), false)?.done === true
        : Boolean(open && sessionLeft(open.startedAt, open.durationSeconds, Date.now(), { pausedAt: open.pausedAt, totalPausedMs: open.totalPausedMs }) === 0);
      if (open && open.endedAt === undefined && timedOut) {
        const endedAt = open.startedAt + open.durationSeconds * 1000 + (open.totalPausedMs ?? 0);
        await finishMove(open.id, endedAt);
        setSession({ ...open, endedAt });
        return;
      }
      setSession(open ?? null);
    });
  }, []);

  const done = Boolean(session?.endedAt) || (session !== null && !session.rounds && left === 0);
  const showPlank = plank && (!session || Boolean(session.rounds));
  const phases = plankPhases(session?.rounds ?? PLANK_ROUNDS);
  const plankFrame = session?.rounds ? phaseFrame(phaseClock(session), phases, now, false) : null;
  const plankRoundNow = plankRound(phases, plankFrame?.phaseIndex ?? 0, session?.rounds ?? PLANK_ROUNDS);
  const plankColor = phaseColorToken(plankFrame?.id ?? "active", Boolean(session?.pausedAt));

  useEffect(() => {
    if (!session?.rounds || session.endedAt || session.pausedAt || !plankFrame?.done) return;
    const current = session;
    void finishMove(current.id).then(() => setSession({ ...current, endedAt: Date.now() }));
  }, [plankFrame?.done, session]);

  useEffect(() => {
    if (!session || session.rounds || session.endedAt || session.pausedAt || left !== 0) return;
    const current = session;
    void finishMove(current.id).then(() => setSession({ ...current, endedAt: Date.now() }));
  }, [left, session]);

  if (showPlank) {
    return (
      <main className="px-5 pb-8 pt-2 text-center">
        <p className="text-[13px] font-medium tracking-[0.14em] text-muted">{copy.move}</p>
        <h1 className="mt-2 text-[32px] font-semibold">{copy.plankTitle}</h1>
        <p className="mt-2 text-[15px] text-muted">{format(copy.setOf, plankRoundNow)}</p>
        <DayPicture id="plank" className="mx-auto mt-6 h-44 w-full rounded-[20px]" />
        <p className="mt-4 text-[15px] text-muted">{copy.plankLine}</p>
        <p className="mt-6 text-[40px] font-semibold tabular-nums" style={{ color: plankColor }}>
          {session ? formatClock(phaseSeconds(plankFrame?.phaseRemainingMs ?? 0)) : format(copy.plankCard, { rounds: PLANK_ROUNDS, seconds: 30 })}
        </p>
        <p className="text-[13px] text-muted">{copy.holdTime}</p>
        <p className="mt-2 text-[15px] font-semibold tabular-nums text-lime">{sessionPercent}%</p>
        {plankFrame?.id === "rest" ? null : (
          <p className="mt-3 text-[14px] text-muted">{format(copy.nextRest, { seconds: 30 })}</p>
        )}
        {!session?.endedAt && (
          <div className="mt-8 grid grid-cols-2 gap-2">
            <button
              type="button"
              className="h-14 rounded-[20px] bg-surface text-[17px] font-semibold"
              onClick={() => {
                if (!session) {
                  const seconds = Math.round(phaseListDuration(plankPhases(PLANK_ROUNDS)) / 1000);
                  void beginMove("plank", seconds, Date.now(), PLANK_ROUNDS).then(setSession);
                  return;
                }
                const current = session;
                if (current.pausedAt) {
                  void resumeMove(current.id).then(() => openMove().then((open) => setSession(open ?? current)));
                  return;
                }
                void pauseMove(current.id).then(() => setSession({ ...current, pausedAt: Date.now() }));
              }}
            >
              {!session ? copy.start : session.pausedAt ? copy.resume : copy.pause}
            </button>
            <button
              type="button"
              className="h-14 rounded-[20px] bg-lime text-[17px] font-semibold text-graphite"
              onClick={() => {
                if (!session || session.endedAt) return;
                const current = session;
                const openPause = current.pausedAt ? Math.max(0, now - current.pausedAt) : 0;
                void finishMove(current.id, now).then(() =>
                  setSession({
                    ...current,
                    endedAt: now,
                    pausedAt: undefined,
                    totalPausedMs: (current.totalPausedMs ?? 0) + openPause,
                  }),
                );
              }}
            >
              {copy.endSession}
            </button>
          </div>
        )}
        {session?.endedAt && <p className="mt-8 text-[17px] font-semibold">{copy.doneToday}</p>}
      </main>
    );
  }

  return (
    <main className="px-5 pb-8 pt-2 text-center">
      <p className="text-[13px] font-medium tracking-[0.14em] text-muted">{copy.move}</p>
      <h1 className="mt-2 text-[32px] font-semibold">{activePlan ? copy[moveCopyKey(activePlan.kind)] : copy.move}</h1>
      {activePlan ? <MovePhoto kind={activePlan.kind} /> : null}
      <div className="relative mx-auto mt-8 h-52 w-52">
        <FlowRing
          progress={Math.max(0, 1 - left / Math.max(1, (activePlan?.seconds ?? 1) * 1000))}
          color="var(--color-lime)"
          className="h-full w-full"
        />
        <p className="absolute inset-0 flex items-center justify-center text-[28px] font-semibold tabular-nums">
          {formatDuration(done ? 0 : left)}
        </p>
      </div>
      <p className="mt-4 text-[15px] font-semibold tabular-nums text-lime">{sessionPercent}%</p>
      {session && (
        <p className="mt-4 text-[15px] text-muted">
          {copy.elapsed} · {formatClock(Math.floor(tracked / 1000))}
        </p>
      )}
      {!session || done ? (
        <button
          type="button"
          className="mt-8 h-14 w-full rounded-[20px] bg-lime text-[17px] font-semibold text-graphite"
          onClick={() => {
            if (!session && activePlan) {
              void beginMove(activePlan.kind, activePlan.seconds).then(setSession);
            }
          }}
        >
          {done ? copy.doneToday : copy.start}
        </button>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-2">
          <button
            type="button"
            className="h-14 rounded-[20px] bg-surface text-[17px] font-semibold"
            onClick={() => {
              const current = session;
              if (current.pausedAt) {
                void resumeMove(current.id).then(() => openMove().then((open) => setSession(open ?? current)));
                return;
              }
              void pauseMove(current.id).then(() => setSession({ ...current, pausedAt: Date.now() }));
            }}
          >
            {session.pausedAt ? copy.resume : copy.pause}
          </button>
          <button
            type="button"
            className="h-14 rounded-[20px] bg-lime text-[17px] font-semibold text-graphite"
            onClick={() => {
              const current = session;
              const openPause = current.pausedAt ? Math.max(0, now - current.pausedAt) : 0;
              void finishMove(current.id, now).then(() =>
                setSession({
                  ...current,
                  endedAt: now,
                  pausedAt: undefined,
                  totalPausedMs: (current.totalPausedMs ?? 0) + openPause,
                }),
              );
            }}
          >
            {copy.endSession}
          </button>
        </div>
      )}
      <p className="mt-4 text-[15px] text-muted">
        {format(copy.minutesShort, { count: Math.round((activePlan?.seconds ?? 0) / 60) })}
      </p>
    </main>
  );
}

function MovePhoto({ kind }: { kind: MoveKind }) {
  const visual = moveVisual(kind);
  if (visual.picture) return <DayPicture id={visual.picture} className="mx-auto mt-6 h-44 w-full rounded-[20px]" />;
  return <EquipmentIcon id="bodyweight" className="mx-auto mt-6 h-44 w-full rounded-[20px]" />;
}
