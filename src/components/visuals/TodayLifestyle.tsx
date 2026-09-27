"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useWallClock } from "@/components/shell/useWallClock";
import { FastingDial } from "@/components/visuals/FastingDial";
import { PlankFigure } from "@/components/visuals/PlankFigure";
import { WaterBottle } from "@/components/visuals/WaterBottle";
import { format } from "@/i18n";
import { lifeCopy } from "@/i18n/lifestyle";
import { useCopy } from "@/i18n/client";
import { completedChecks, dayKey, daySignal, moveCopyKey, moveForTraining, trainingFocus } from "@/services/day";
import { PLANK_HOLD_MS, PLANK_ROUNDS } from "@/services/phases";
import {
  DEFAULT_MOVE,
  DEFAULT_SLEEP,
  MIND_SECONDS,
  WATER_GOAL_ML,
  activeFast,
  addWater,
  bottleRatio,
  consumedToday,
  fastingClock,
  fastHours,
  finishedToday,
  formatAmount,
  formatDuration,
  formatLiters,
  formatSleepMinutes,
  loadFasts,
  loadMeal,
  loadMovePrefs,
  loadSleep,
  loadSleepCheckin,
  loadWater,
  meetsSleepBenchmark,
  windMarked,
  type MovePreferences,
  type SleepCheckin,
  type FastingSession,
  type SleepPreferences,
  type WaterEntry,
} from "@/services/lifestyle";

function clockLabel(locale: string, ms: number): string {
  return new Date(ms).toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit" });
}

export function TodayLifestyle({
  trainingDone,
  compact,
  adviceCount,
  hasWorkout,
  muscles,
}: {
  trainingDone: boolean;
  compact: boolean;
  adviceCount: number;
  hasWorkout: boolean;
  muscles: string[];
}) {
  const { href, locale } = useCopy();
  const copy = lifeCopy(locale);
  const [entries, setEntries] = useState<WaterEntry[]>([]);
  const [fasts, setFasts] = useState<FastingSession[]>([]);
  const [sleep, setSleep] = useState<SleepPreferences>(DEFAULT_SLEEP);
  const [movePrefs, setMovePrefs] = useState<MovePreferences>(DEFAULT_MOVE);
  const [sleepLog, setSleepLog] = useState<SleepCheckin | undefined>(undefined);
  const [flags, setFlags] = useState({ movement: false, mind: false, meals: false, wind: false });
  const [note, setNote] = useState("");
  const now = useWallClock(true);
  const plan = moveForTraining(trainingFocus(muscles, trainingDone, hasWorkout), new Date(now));

  useEffect(() => {
    const load = () => {
      const day = dayKey();
      void Promise.all([
        loadWater(),
        loadFasts(),
        loadSleep(),
        finishedToday("move"),
        finishedToday("mind"),
        loadMeal(day),
        windMarked(day),
        loadMovePrefs(),
        loadSleepCheckin(day),
      ]).then(([water, sessions, prefs, movement, mind, meal, wind, moves, logged]) => {
        setEntries(water);
        setFasts(sessions);
        setSleep(prefs);
        setMovePrefs(moves);
        setSleepLog(logged);
        setFlags({ movement, mind, meals: Boolean(meal && (meal.fruit || meal.protein || meal.goal)), wind });
      });
    };
    load();
    const onShow = () => {
      if (document.visibilityState === "visible") load();
    };
    document.addEventListener("visibilitychange", onShow);
    window.addEventListener("focus", onShow);
    return () => {
      document.removeEventListener("visibilitychange", onShow);
      window.removeEventListener("focus", onShow);
    };
  }, []);

  const current = activeFast(fasts, now);
  const drank = consumedToday(entries, now);
  const left = Math.max(0, WATER_GOAL_ML - drank);
  const clock = current ? fastingClock(current, now) : null;
  const signal =
    compact || adviceCount >= 2
      ? null
      : daySignal({
          now: new Date(now),
          waterMl: drank,
          goalMl: WATER_GOAL_ML,
          bedtime: sleep.bedtime,
          windDown: sleep.windDown && !flags.wind,
        });
  const checks = [
    trainingDone,
    drank >= WATER_GOAL_ML,
    flags.movement,
    flags.mind,
    flags.meals,
    Boolean(sleepLog),
  ];
  const done = completedChecks({
    training: trainingDone,
    water: drank >= WATER_GOAL_ML,
    movement: flags.movement,
    mind: flags.mind,
    meals: flags.meals,
    sleep: Boolean(sleepLog),
  });

  async function log(amountMl: number) {
    await addWater(amountMl);
    setEntries(await loadWater());
    setNote(copy.added.replace("{amount}", formatAmount(amountMl)));
    window.setTimeout(() => setNote(""), 1600);
  }

  return (
    <div className="mt-4 space-y-3">
      {signal?.id === "water-none" && (
        <section className="rounded-[20px] bg-surface p-5">
          <p className="text-[13px] font-medium tracking-[0.14em] text-muted">{copy.rightNow}</p>
          <p className="mt-2 text-[17px] font-semibold">{copy.waterNone}</p>
        </section>
      )}
      {signal?.id === "water-half" && (
        <section className="rounded-[20px] bg-surface p-5">
          <p className="text-[13px] font-medium tracking-[0.14em] text-muted">{copy.water}</p>
          <p className="mt-2 text-[22px] font-semibold">
            {formatLiters(signal.loggedMl, 2)}
            <span className="text-[15px] text-muted"> / {formatLiters(signal.goalMl, 2)}</span>
          </p>
          <p className="mt-2 text-[15px] text-muted">{copy.belowHalf}</p>
        </section>
      )}
      {signal?.id === "wind-down" && (
        <Link href={href("/evening")} className="block rounded-[20px] bg-surface p-5">
          <p className="text-[13px] font-medium tracking-[0.14em] text-muted">{copy.rightNow}</p>
          <p className="mt-2 text-[22px] font-semibold">{copy.windDown}</p>
          <p className="mt-1 text-[15px] text-muted">
            {copy.bedtime} · {sleep.bedtime}
          </p>
        </Link>
      )}

      {!compact && (
        <section>
          <p className="text-[13px] font-medium tracking-[0.14em] text-muted">{copy.yourDay}</p>
          <div className="mt-3 flex gap-2">
            {checks.map((on, index) => (
              <span key={index} className={`h-2.5 w-2.5 rounded-full ${on ? "bg-lime" : "bg-line"}`} />
            ))}
          </div>
          <p className="mt-2 text-[14px] text-muted">{format(copy.checkIns, { done, total: checks.length })}</p>
        </section>
      )}

      <div className={compact ? "" : "grid grid-cols-2 gap-2"}>
        <section className="rounded-[20px] bg-surface p-4">
          <Link href={href("/hydration")} className="flex items-center gap-3 text-ink">
            <WaterBottle ratio={bottleRatio(drank)} className="h-16 w-10 shrink-0" />
            <div>
              <p className="text-[13px] font-medium tracking-[0.14em] text-muted">{copy.water}</p>
              <p className="mt-1 text-[16px] font-semibold">
                {formatLiters(drank, 2)}
                <span className="text-[12px] text-muted"> / {formatLiters(WATER_GOAL_ML, 2)}</span>
              </p>
            </div>
          </Link>
          <div className="mt-3 grid grid-cols-2 gap-1">
            {[250, 500].map((amount) => (
              <button key={amount} type="button" onClick={() => void log(amount)} className="h-10 rounded-[12px] bg-elevated text-[14px] font-semibold">
                +{amount}
              </button>
            ))}
          </div>
          {note && <p className="mt-2 text-[13px] text-ok">{note}</p>}
          {left === 0 && <p className="mt-2 text-[13px] text-muted">{copy.goalReached}</p>}
        </section>

        {!compact && (
        <>
        {movePrefs.dailyMove && (
        <Link href={href("/move")} className="rounded-[20px] bg-surface p-4">
          <p className="text-[13px] font-medium tracking-[0.14em] text-muted">{copy.move}</p>
          {movePrefs.dailyPlank ? (
            <>
              <PlankFigure className="mt-2 h-14 w-full text-ink" />
              <p className="mt-2 text-[18px] font-semibold">{copy.plankTitle}</p>
              <p className="mt-1 text-[14px] text-muted">{format(copy.plankCard, { rounds: PLANK_ROUNDS, seconds: PLANK_HOLD_MS / 1000 })}</p>
            </>
          ) : (
            <>
              <p className="mt-2 text-[18px] font-semibold">{copy[moveCopyKey(plan.kind)]}</p>
              <p className="mt-1 text-[14px] text-muted">{format(copy.minutesShort, { count: Math.round(plan.seconds / 60) })}</p>
            </>
          )}
          <p className="mt-4 text-[15px] font-semibold text-lime">{copy.start}</p>
        </Link>
        )}

        <Link href={href("/breathe")} className="rounded-[20px] bg-surface p-4">
          <p className="text-[13px] font-medium tracking-[0.14em] text-muted">{copy.mind}</p>
          <div className="mx-auto mt-3 h-14 w-14 rounded-full bg-lime/25" />
          <p className="mt-3 text-[14px] text-muted">{format(copy.minutesShort, { count: MIND_SECONDS / 60 })}</p>
        </Link>

        <Link href={href("/meals")} className="rounded-[20px] bg-surface p-4">
          <p className="text-[13px] font-medium tracking-[0.14em] text-muted">{copy.meals}</p>
          <p className="mt-3 text-[16px] font-semibold">{copy.mealsAsk}</p>
        </Link>

        <Link href={href("/sleep")} className="rounded-[20px] bg-surface p-4">
          <p className="text-[13px] font-medium tracking-[0.14em] text-muted">{copy.sleep}</p>
          {sleepLog ? (
            <>
              <p className="mt-3 text-[22px] font-semibold">{formatSleepMinutes(sleepLog.durationMinutes)}</p>
              <p className="mt-1 text-[14px] text-muted">{meetsSleepBenchmark(sleepLog.durationMinutes) ? copy.sleepMark : copy.sleepUnder}</p>
            </>
          ) : (
            <p className="mt-3 text-[16px] font-semibold">{copy.sleepAsk}</p>
          )}
        </Link>

        <section className="rounded-[20px] bg-surface p-4">
          {current && clock && clock.phase !== "done" ? (
            <Link href={href("/fasting")} className="block">
              <p className="text-[13px] font-medium tracking-[0.14em] text-muted">
                {clock.phase === "fasting" ? copy.fasting : copy.eating}
              </p>
              <div className="relative mx-auto mt-2 h-16 w-16">
                <FastingDial
                  progress={clock.progress}
                  fastingShare={fastHours(current.type) / 24}
                  phase={clock.phase === "eating" ? "eating" : "fasting"}
                  className="h-full w-full"
                />
              </div>
              <p className="mt-2 text-[16px] font-semibold">{formatDuration(clock.remainingMs)}</p>
              <p className="mt-1 text-[13px] text-muted">
                {clock.phase === "fasting" ? copy.ends : copy.closes}{" "}
                {clockLabel(locale, clock.phase === "fasting" ? current.plannedEndAt : clock.eatingEndsAt)}
              </p>
            </Link>
          ) : (
            <Link href={href("/fasting")} className="block">
              <p className="text-[13px] font-medium tracking-[0.14em] text-muted">{copy.fasting}</p>
              <FastingDial progress={0} fastingShare={16 / 24} className="mt-3 h-16 w-16" />
              <p className="mt-2 text-[16px] font-semibold">{copy.startFast}</p>
            </Link>
          )}
        </section>
        </>
        )}
      </div>
    </div>
  );
}
