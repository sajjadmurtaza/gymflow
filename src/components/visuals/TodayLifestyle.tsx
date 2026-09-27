"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useWallClock } from "@/components/shell/useWallClock";
import { FastingDial } from "@/components/visuals/FastingDial";
import { MealBowl, SleepMoon, StillMind, WalkShoe } from "@/components/visuals/DayPictures";
import { PlankFigure } from "@/components/visuals/PlankFigure";
import { WaterBottle } from "@/components/visuals/WaterBottle";
import { format } from "@/i18n";
import { lifeCopy } from "@/i18n/lifestyle";
import { useCopy } from "@/i18n/client";
import type { ActivityLevel } from "@/types";
import { dayKey, daySignal, moveCopyKey, moveForTraining, trainingFocus } from "@/services/day";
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
  activity,
}: {
  trainingDone: boolean;
  compact: boolean;
  adviceCount: number;
  hasWorkout: boolean;
  muscles: string[];
  activity?: ActivityLevel;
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
  const plan = moveForTraining(trainingFocus(muscles, trainingDone, hasWorkout), new Date(now), activity);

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

      <div className="mt-4 flex flex-col gap-2">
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

        <div className="grid grid-cols-2 gap-2">
        {movePrefs.dailyMove && (
        <Link href={href("/move")} className="rounded-[20px] bg-surface p-4">
          <div className="flex h-16 items-center justify-center rounded-[16px] bg-elevated">
            {movePrefs.dailyPlank ? <PlankFigure className="h-14 w-24 text-ink" /> : <WalkShoe />}
          </div>
          <p className="mt-3 text-[13px] font-medium tracking-[0.12em] text-muted">{copy.move}</p>
          <p className="mt-1 text-[16px] font-semibold leading-tight">{movePrefs.dailyPlank ? copy.plankTitle : copy[moveCopyKey(plan.kind)]}</p>
          <p className="mt-1 text-[13px] text-muted">
            {movePrefs.dailyPlank
              ? format(copy.plankCard, { rounds: PLANK_ROUNDS, seconds: PLANK_HOLD_MS / 1000 })
              : format(copy.minutesShort, { count: Math.round(plan.seconds / 60) })}
          </p>
        </Link>
        )}

        <Link href={href("/breathe")} className="rounded-[20px] bg-surface p-4">
          <div className="flex h-16 items-center justify-center rounded-[16px] bg-elevated">
            <StillMind />
          </div>
          <p className="mt-3 text-[13px] font-medium tracking-[0.12em] text-muted">{copy.mind}</p>
          <p className="mt-1 text-[16px] font-semibold">{format(copy.minutesShort, { count: MIND_SECONDS / 60 })}</p>
        </Link>

        <Link href={href("/meals")} className="rounded-[20px] bg-surface p-4">
          <div className="flex h-16 items-center justify-center rounded-[16px] bg-elevated">
            <MealBowl />
          </div>
          <p className="mt-3 text-[13px] font-medium tracking-[0.12em] text-muted">{copy.meals}</p>
          <p className="mt-1 text-[16px] font-semibold leading-tight">{copy.mealsAsk}</p>
        </Link>

        <Link href={href("/sleep")} className="rounded-[20px] bg-surface p-4">
          <div className="flex h-16 items-center justify-center rounded-[16px] bg-elevated">
            <SleepMoon />
          </div>
          <p className="mt-3 text-[13px] font-medium tracking-[0.12em] text-muted">{copy.sleep}</p>
          {sleepLog ? (
            <>
              <p className="mt-1 text-[16px] font-semibold">{formatSleepMinutes(sleepLog.durationMinutes)}</p>
              <p className="mt-1 text-[13px] text-muted">{meetsSleepBenchmark(sleepLog.durationMinutes) ? copy.sleepMark : copy.sleepUnder}</p>
            </>
          ) : (
            <p className="mt-1 text-[16px] font-semibold leading-tight">{copy.sleepAsk}</p>
          )}
        </Link>
        </div>

        <section className="rounded-[20px] bg-surface p-4">
          {current && clock && clock.phase !== "done" ? (
            <Link href={href("/fasting")} className="flex items-center gap-4">
              <FastingDial
                progress={clock.progress}
                fastingShare={fastHours(current.type) / 24}
                phase={clock.phase === "eating" ? "eating" : "fasting"}
                className="h-16 w-16 shrink-0"
              />
              <div className="min-w-0">
                <p className="text-[13px] font-medium tracking-[0.14em] text-muted">
                  {clock.phase === "fasting" ? copy.fasting : copy.eating}
                </p>
                <p className="mt-1 text-[18px] font-semibold">{formatDuration(clock.remainingMs)}</p>
                <p className="mt-1 text-[13px] text-muted">
                  {clock.phase === "fasting" ? copy.ends : copy.closes}{" "}
                  {clockLabel(locale, clock.phase === "fasting" ? current.plannedEndAt : clock.eatingEndsAt)}
                </p>
              </div>
            </Link>
          ) : (
            <Link href={href("/fasting")} className="flex items-center gap-4">
              <FastingDial progress={0} fastingShare={16 / 24} className="h-16 w-16 shrink-0" />
              <div>
                <p className="text-[13px] font-medium tracking-[0.14em] text-muted">{copy.fasting}</p>
                <p className="mt-1 text-[18px] font-semibold">{copy.startFast}</p>
              </div>
            </Link>
          )}
        </section>
      </div>
    </div>
  );
}
