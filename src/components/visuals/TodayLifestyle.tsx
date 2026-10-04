"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useWallClock } from "@/components/shell/useWallClock";
import { FastingDial, FastingKey } from "@/components/visuals/FastingDial";
import { DayPicture, type DayPictureId } from "@/components/visuals/DayPictures";
import { wellbeingLayout } from "@/components/visuals/wellbeingLayout";
import { Icon } from "@/components/ui/chrome";
import { EquipmentIcon } from "@/components/visuals/EquipmentIcon";
import { WaterBottle } from "@/components/visuals/WaterBottle";
import { format } from "@/i18n";
import { lifeCopy } from "@/i18n/lifestyle";
import { onSaved } from "@/services/saved";
import { useCopy } from "@/i18n/client";
import type { ActivityLevel, EquipmentId } from "@/types";
import { dayKey, daySignal, moveCopyKey, moveForTraining, moveVisual, trainingFocus } from "@/services/day";
import { PLANK_HOLD_MS, PLANK_ROUNDS } from "@/services/phases";
import { companionForName, DEFAULT_COMPANION, loadCompanionPrefs, type CompanionPreferences } from "@/services/companion";
import { loadProfile } from "@/services/storage";
import {
  DEFAULT_MOVE,
  DEFAULT_SLEEP,
  DEFAULT_FAST_HOURS,
  MIND_SECONDS,
  WATER_GOAL_ML,
  activeFast,
  activityPoint,
  addWater,
  bottleRatio,
  buildDayPoints,
  consumedToday,
  dayStart,
  fastingClock,
  fastCheckedIn,
  fastSpanHours,
  finishedToday,
  formatAmount,
  formatDuration,
  formatHoursMinutes,
  formatLiters,
  formatSleepMinutes,
  loadRecentFasts,
  azkarDone,
  loadAzkar,
  loadMeal,
  loadMindSince,
  loadMovePrefs,
  loadMoveSince,
  loadSleep,
  loadSleepCheckin,
  loadWaterSince,
  meetsSleepBenchmark,
  windMarked,
  type MovePreferences,
  type SleepCheckin,
  type FastingSession,
  type MindSession,
  type MovementSession,
  type SleepPreferences,
  type WaterEntry,
} from "@/services/lifestyle";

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
  const [companion, setCompanion] = useState<CompanionPreferences>(DEFAULT_COMPANION);
  const [sleepLog, setSleepLog] = useState<SleepCheckin | undefined>(undefined);
  const [moves, setMoves] = useState<MovementSession[]>([]);
  const [minds, setMinds] = useState<MindSession[]>([]);
  const [flags, setFlags] = useState({ movement: false, mind: false, meals: false, wind: false, azkar: false });
  const [note, setNote] = useState("");
  const openToday =
    moves.some((row) => row.endedAt === undefined && row.startedAt >= dayStart()) ||
    minds.some((row) => row.endedAt === undefined && row.startedAt >= dayStart());
  const now = useWallClock(true, openToday ? 1000 : 60_000);
  const plan = moveForTraining(trainingFocus(muscles, trainingDone, hasWorkout), new Date(now), activity);
  const moveArt = moveVisual(plan.kind);

  useEffect(() => {
    const load = () => {
      const day = dayKey();
      void Promise.all([
        loadWaterSince(dayStart()),
        loadRecentFasts(),
        loadSleep(),
        finishedToday("move"),
        finishedToday("mind"),
        loadMeal(day),
        windMarked(day),
        loadMovePrefs(),
        loadSleepCheckin(day),
        loadCompanionPrefs(),
        loadMoveSince(dayStart()),
        loadMindSince(dayStart()),
        loadAzkar(day),
        loadProfile(),
      ]).then(([water, sessions, prefs, movement, mind, meal, wind, moves, logged, companionPrefs, moveRows, mindRows, azkar, profile]) => {
        setEntries(water);
        setFasts(sessions);
        setSleep(prefs);
        setMovePrefs(moves);
        setMoves(moveRows);
        setMinds(mindRows);
        setCompanion(companionForName(companionPrefs, profile?.name, profile?.muslim));
        setSleepLog(logged);
        setFlags({
          movement,
          mind,
          meals: Boolean(meal && (meal.fruit || meal.protein || meal.goal)),
          wind,
          azkar: azkarDone(azkar),
        });
      });
    };
    load();
    const onShow = () => {
      if (document.visibilityState === "visible") load();
    };
    document.addEventListener("visibilitychange", onShow);
    window.addEventListener("focus", onShow);
    const stopSaved = onSaved(load);
    return () => {
      stopSaved();
      document.removeEventListener("visibilitychange", onShow);
      window.removeEventListener("focus", onShow);
    };
  }, []);

  const drank = consumedToday(entries, now);
  const points = buildDayPoints({
    now,
    waterMl: drank,
    sleepMinutes: sleepLog?.durationMinutes,
    fasts,
    moves,
    minds,
    mealLogged: flags.meals,
  });
  const left = Math.max(0, WATER_GOAL_ML - drank);
  const movePercent = plan.kind === "walk5" || plan.kind === "walk10" ? points.walk : activityPoint(moves, now, [plan.kind]);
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
    setEntries(await loadWaterSince(dayStart()));
    setNote(copy.added.replace("{amount}", formatAmount(amountMl)));
    window.setTimeout(() => setNote(""), 1600);
  }

  return (
    <div className="mt-4 space-y-3">
      {companion.water && signal?.id === "water-none" && (
        <section className="rounded-[20px] bg-surface p-5">
          <p className="text-[13px] font-medium tracking-[0.14em] text-muted">{copy.rightNow}</p>
          <p className="mt-2 text-[17px] font-semibold">{copy.waterNone}</p>
        </section>
      )}
      {companion.water && signal?.id === "water-half" && (
        <section className="rounded-[20px] bg-surface p-5">
          <p className="text-[13px] font-medium tracking-[0.14em] text-muted">{copy.water}</p>
          <p className="mt-2 text-[22px] font-semibold">
            {formatLiters(signal.loggedMl, 2)}
            <span className="text-[15px] text-muted"> / {formatLiters(signal.goalMl, 2)}</span>
          </p>
          <p className="mt-2 text-[15px] text-muted">{copy.belowHalf}</p>
        </section>
      )}
      {companion.sleep && signal?.id === "wind-down" && (
        <Link href={href("/evening")} className="block rounded-[20px] bg-surface p-5">
          <p className="text-[13px] font-medium tracking-[0.14em] text-muted">{copy.rightNow}</p>
          <p className="mt-2 text-[22px] font-semibold">{copy.windDown}</p>
          <p className="mt-1 text-[15px] text-muted">
            {copy.bedtime} · {sleep.bedtime}
          </p>
        </Link>
      )}

      <div className="mt-4 flex flex-col gap-2">
        {companion.water ? (
        <section className="rounded-[20px] bg-surface p-4 md:flex md:flex-wrap md:items-center md:justify-between md:gap-6">
          <Link href={href("/hydration")} className="flex items-center gap-3 text-ink">
            <WaterBottle ratio={bottleRatio(drank)} className="h-20 w-14 shrink-0" />
            <div>
              <p className="flex items-center gap-2 text-[13px] font-medium tracking-[0.14em] text-muted">
                {copy.water}
                {points.water >= 100 ? <DoneMark /> : null}
              </p>
              <p className="mt-1 text-[22px] font-semibold tabular-nums leading-none">{points.water}%</p>
              <p className="mt-1 text-[16px] font-semibold">
                {formatLiters(drank, 2)}
                <span className="text-[12px] text-muted"> / {formatLiters(WATER_GOAL_ML, 2)}</span>
              </p>
            </div>
          </Link>
          <div className="mt-3 grid grid-cols-2 gap-1 md:mt-0 md:w-56 md:shrink-0">
            {[250, 500].map((amount) => (
              <button key={amount} type="button" onClick={() => void log(amount)} className="h-10 rounded-[12px] bg-elevated text-[14px] font-semibold">
                +{amount}
              </button>
            ))}
          </div>
          {note && <p className="mt-2 text-[13px] text-ok md:basis-full">{note}</p>}
          {left === 0 && <p className="mt-2 text-[13px] text-muted md:basis-full">{copy.goalReached}</p>}
        </section>
        ) : null}

        <DayGrid
          cards={enabledCards([
            companion.move && movePrefs.dailyMove
              ? {
                  id: "move",
                  href: href("/move"),
                  picture: moveArt.picture,
                  gear: moveArt.gear,
                  kicker: copy.move,
                  title: copy[moveCopyKey(plan.kind)],
                  detail: format(copy.minutesShort, { count: Math.round(plan.seconds / 60) }),
                  percent: movePercent,
                  done: movePercent >= 100,
                }
              : companion.move && movePrefs.dailyPlank
                ? {
                    id: "move",
                    href: href("/move/plank"),
                    picture: "plank",
                    kicker: copy.move,
                    title: copy.plankTitle,
                    detail: format(copy.plankCard, { rounds: PLANK_ROUNDS, seconds: PLANK_HOLD_MS / 1000 }),
                    percent: points.plank,
                    done: points.plank >= 100,
                  }
                : null,
            companion.mind
              ? {
              id: "mind",
              href: href("/breathe"),
              picture: "mind",
              kicker: copy.mind,
              title: copy.relaxTitle,
              detail: points.mind >= 100
                ? format(copy.minutesShort, { count: MIND_SECONDS / 60 })
                : `${format(copy.minutesShort, { count: MIND_SECONDS / 60 })} · ${copy.start}`,
              percent: points.mind,
              done: points.mind >= 100,
            }
              : null,
            companion.meals
              ? {
              id: "meals",
              href: href("/meals"),
              picture: "meals",
              kicker: copy.meals,
              title: flags.meals ? copy.mealDone : copy.notLogged,
              detail: flags.meals ? undefined : copy.checkIn,
              percent: points.meals,
              done: flags.meals,
            }
              : null,
            companion.sleep
              ? {
              id: "sleep",
              href: href("/sleep"),
              picture: "sleep",
              kicker: copy.sleep,
              title: sleepLog ? formatSleepMinutes(sleepLog.durationMinutes) : copy.sleepIdle,
              detail: sleepLog ? (meetsSleepBenchmark(sleepLog.durationMinutes) ? copy.sleepMark : copy.sleepUnder) : copy.checkIn,
              percent: points.sleep,
              done: Boolean(sleepLog),
            }
              : null,
            companion.azkar
              ? {
              id: "azkar",
              href: href("/azkar"),
              kicker: copy.azkar,
              title: flags.azkar ? copy.mealDone : copy.azkarIdle,
              detail: flags.azkar ? undefined : copy.checkIn,
              percent: flags.azkar ? 100 : 0,
              done: flags.azkar,
            }
              : null,
          ])}
        />

        {companion.move && movePrefs.dailyMove && movePrefs.dailyPlank ? (
          <Link
            href={href("/move/plank")}
            className="flex min-h-16 items-center gap-3 rounded-[20px] bg-surface px-3 py-2"
          >
            <DayPicture id="plank" className="h-12 w-12 shrink-0 rounded-[14px]" />
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.12em] text-muted">
                {copy.optionalExtra}
                {points.plank >= 100 ? <DoneMark /> : null}
              </span>
              <span className="mt-1 block truncate text-[14px] font-semibold leading-tight">{copy.plankTitle}</span>
              <span className="mt-1 block truncate text-[13px] text-muted">{format(copy.plankCard, { rounds: PLANK_ROUNDS, seconds: PLANK_HOLD_MS / 1000 })}</span>
            </span>
          </Link>
        ) : null}

        {companion.fast ? <FastingCard fasts={fasts} /> : null}
      </div>
    </div>
  );
}

type DayCard = {
  id: string;
  href: string;
  picture?: DayPictureId;
  gear?: EquipmentId;
  kicker: string;
  title: string;
  detail?: string;
  percent?: number;
  done?: boolean;
};

function FastingCard({ fasts }: { fasts: FastingSession[] }) {
  const { href, locale } = useCopy();
  const copy = lifeCopy(locale);
  const ticking = fasts.some((session) => session.endedAt === undefined);
  const now = useWallClock(ticking);
  const current = activeFast(fasts, now);
  const clock = current ? fastingClock(current, now) : null;
  const done = fastCheckedIn(fasts, now);
  const clockLine =
    clock && clock.phase !== "done"
      ? format(clock.phase === "eating" ? copy.closeIn : copy.breakIn, { time: formatHoursMinutes(clock.remainingMs) })
      : "";
  return (
    <section className="relative rounded-[24px] bg-surface p-5">
      {current && clock && clock.phase !== "done" ? (
        <Link href={href("/fasting")} className="flex items-center gap-5">
          <FastingDial
            progress={clock.progress}
            fastingShare={fastSpanHours(current) / 24}
            phase={clock.phase === "eating" ? "eating" : "fasting"}
            percent={Math.round(clock.progress * 100)}
            className="h-32 w-32 shrink-0"
          />
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.14em] text-muted">
              {format(copy.fastChoice, { hours: fastSpanHours(current) })}
              {done ? <DoneMark /> : null}
            </p>
            <p className="mt-2 text-[13px] font-medium uppercase tracking-[0.12em] text-muted">{copy.elapsed}</p>
            <p className="mt-1 text-[28px] font-semibold leading-none">{formatDuration(clock.elapsedMs)}</p>
            <p className="mt-2 text-[14px] text-lime">{clockLine}</p>
            <div className="mt-3">
              <FastingKey fasting={copy.fasting} eating={copy.eating} />
            </div>
          </div>
        </Link>
      ) : (
        <Link href={href("/fasting")} className="flex items-center gap-5">
          <FastingDial progress={0} fastingShare={DEFAULT_FAST_HOURS / 24} percent={0} className="h-32 w-32 shrink-0" />
          <div>
            <p className="flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.14em] text-muted">
              {copy.fasting}
              {done ? <DoneMark /> : null}
            </p>
            <p className="mt-2 text-[28px] font-semibold leading-none">{copy.startFast}</p>
            <p className="mt-2 text-[14px] text-muted">{format(copy.fastChoice, { hours: DEFAULT_FAST_HOURS })}</p>
            <div className="mt-3">
              <FastingKey fasting={copy.fasting} eating={copy.eating} />
            </div>
          </div>
        </Link>
      )}
    </section>
  );
}

function enabledCards(cards: Array<DayCard | null>): DayCard[] {
  return cards.filter((card): card is DayCard => card !== null);
}

function DoneMark() {
  return (
    <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-lime text-graphite" aria-hidden="true">
      <Icon name="check" className="h-2.5 w-2.5" />
    </span>
  );
}

function DayGrid({ cards }: { cards: DayCard[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 max-[360px]:grid-cols-1 md:grid-cols-3 xl:grid-cols-2">
      {cards.map((card, index) => (
        <DayTile key={card.id} {...card} layout={wellbeingLayout(index, cards.length)} />
      ))}
    </div>
  );
}

function DayTile({
  href,
  picture,
  gear,
  kicker,
  title,
  detail,
  percent,
  done,
  layout,
}: DayCard & { layout: "tile" | "wide" }) {
  const wide = layout === "wide";
  return (
    <Link
      href={href}
      className={`flex min-h-20 min-w-0 items-center gap-2.5 rounded-[20px] bg-surface p-2 pr-3 ${wide ? "col-span-2 max-[360px]:col-span-1 md:col-span-1" : "col-span-1"}`}
    >
      {gear ? (
        <EquipmentIcon id={gear} className="h-14 w-14 shrink-0 rounded-[14px]" />
      ) : picture ? (
        <DayPicture id={picture} className="h-14 w-14 shrink-0 rounded-[14px]" />
      ) : (
        <span
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[14px] bg-elevated text-[22px] font-semibold text-lime"
          aria-hidden="true"
        >
          ذ
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.12em] text-muted">
          {kicker}
          {done ? <DoneMark /> : null}
        </span>
        <span className="mt-1 block truncate text-[14px] font-semibold leading-tight">{title}</span>
        {percent !== undefined ? <span className="mt-1 block text-[13px] font-semibold tabular-nums text-lime">{percent}%</span> : null}
        {detail ? <span className="mt-1 block truncate text-[13px] text-muted">{detail}</span> : null}
      </span>
    </Link>
  );
}
