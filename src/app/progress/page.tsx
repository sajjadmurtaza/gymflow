"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon, PageHeader } from "@/components/ui/chrome";
import { useWallClock } from "@/components/shell/useWallClock";
import { getExercise } from "@/data/exercises/catalog";
import { ExerciseScene } from "@/components/visuals/ExerciseScene";
import { WaterBottle } from "@/components/visuals/WaterBottle";
import { exerciseName, format, muscleName } from "@/i18n";
import { progressCopy } from "@/i18n/progress";
import { stateCopy } from "@/i18n/states";
import { useCopy } from "@/i18n/client";
import type { Goal, Program, WorkoutSession } from "@/types";
import { completedToday, exercisePoint, plannedWeek } from "@/services/recommendations";
import { loggedExercises, monthCells, mostImproved, muscleBars, recentTracks, tracksLoad } from "@/services/progress-view";
import { summarizeSessions } from "@/services/stats";
import { recentDayKeys } from "@/services/day";
import { dayChecks, dayWaterRatios, goalDaysReached, loadDayPoints, loadMovePrefs, loadWater, type DayPoints } from "@/services/lifestyle";
import { COMPANION_MODULES, loadCompanionAggregate, loadCompanionPrefs, loadDailySummaries, share, weekDateKeys, weekShares } from "@/services/companion";
import { lifeCopy } from "@/i18n/lifestyle";
import { loadActive, loadHistory, loadProfile, loadProgram, mondayIndex } from "@/services/storage";
import { onSaved } from "@/services/saved";

function dayLabel(locale: string, dayOfWeek: number): string {
  const monday = new Date(2026, 0, 5);
  monday.setDate(5 + dayOfWeek);
  return new Intl.DateTimeFormat(locale, { weekday: "narrow" }).format(monday);
}

export default function ProgressPage() {
  const { copy, guide, flow, href, locale } = useCopy();
  const labels = progressCopy(locale);
  const [history, setHistory] = useState<WorkoutSession[]>([]);
  const [program, setProgram] = useState<Program | null>(null);
  const [goal, setGoal] = useState<Goal>("muscle_gain");
  const [companionRows, setCompanionRows] = useState<ReturnType<typeof weekShares> | null>(null);
  const [companionTotal, setCompanionTotal] = useState<number | null>(null);
  const [waterOn, setWaterOn] = useState(true);
  const [waterDays, setWaterDays] = useState<string[]>([]);
  const [waterRatios, setWaterRatios] = useState<number[]>([]);
  const [goalDays, setGoalDays] = useState(0);
  const [points, setPoints] = useState<DayPoints | null>(null);
  const [exercisePercent, setExercisePercent] = useState(0);
  const [showWalk, setShowWalk] = useState(true);
  const [showPlank, setShowPlank] = useState(true);
  const [shown, setShown] = useState({ water: true, mind: true, meals: true, sleep: true, fast: true });
  const [ready, setReady] = useState(false);
  const [hasProfile, setHasProfile] = useState<boolean | null>(null);
  const now = useWallClock(true);

  useEffect(() => {
    let live = true;
    const load = () => {
      const days = recentDayKeys(new Date());
      void dayChecks(Date.now()).then(() =>
        Promise.all([loadHistory(), loadProgram(), loadProfile(), loadWater(), loadDailySummaries(weekDateKeys(new Date())), loadCompanionAggregate(), loadCompanionPrefs(), loadDayPoints(), loadMovePrefs(), loadActive()]),
      ).then(([sessions, saved, profile, water, summaries, aggregate, prefs, todayPoints, moves, active]) => {
        if (!live) return;
        setHistory(sessions);
        setProgram(saved ?? null);
        setGoal(profile?.goal ?? "muscle_gain");
        setHasProfile(Boolean(profile));
        setCompanionRows(weekShares(summaries));
        setCompanionTotal(share(aggregate.completed, aggregate.eligible));
        setWaterOn(prefs.water);
        setWaterDays(days);
        setWaterRatios(dayWaterRatios(water, days));
        setGoalDays(goalDaysReached(water));
        setPoints(todayPoints);
        setShowWalk(prefs.move && moves.dailyMove);
        setShowPlank(prefs.move && moves.dailyPlank);
        setShown({ water: prefs.water, mind: prefs.mind, meals: prefs.meals, sleep: prefs.sleep, fast: prefs.fast });
        const todayPlan = saved?.days.find((day) => day.dayOfWeek === mondayIndex(new Date()));
        const plannedSets = todayPlan?.exercises.reduce((sum, slot) => sum + slot.sets, 0) ?? 0;
        const loggedSets = active?.session.exercises.reduce((sum, log) => sum + log.sets.length, 0) ?? 0;
        setExercisePercent(exercisePoint(loggedSets, plannedSets, completedToday(sessions)));
        setReady(true);
      });
    };
    load();
    const stop = onSaved(load);
    return () => {
      live = false;
      stop();
    };
  }, [locale]);

  useEffect(() => {
    let live = true;
    void loadDayPoints(now).then((todayPoints) => {
      if (live) setPoints(todayPoints);
    });
    return () => {
      live = false;
    };
  }, [now]);

  const stats = summarizeSessions(history);
  const logged = loggedExercises(history);
  const improved = mostImproved(logged);
  const latestPoint = logged
    .flatMap((exercise) => exercise.points.map((point) => ({ id: exercise.id, ...point })))
    .sort((a, b) => b.at - a.at)[0];
  const muscles = muscleBars(history);
  const tracks = recentTracks(history);
  const peak = Math.max(1, ...muscles.map((item) => item.sets));
  const marks = plannedWeek(program?.days ?? [], history);
  const cells = monthCells(history);

  return (
    <main className="px-5 pb-8 pt-2">
      <PageHeader title={copy.progressTitle} />
      {ready && hasProfile === false ? (
        <section className="mt-6 rounded-[20px] bg-surface p-5">
          <h2 className="text-[22px] font-semibold">{guide.onboardTitle}</h2>
          <p className="mt-2 text-[15px] text-muted">{guide.onboardBody}</p>
          <Link href={href("/")} className="mt-5 flex h-14 items-center justify-center rounded-[20px] bg-lime text-[17px] font-semibold text-graphite">
            {flow.continue}
          </Link>
        </section>
      ) : ready && points ? (
        <section className="mt-6 rounded-[20px] bg-surface p-5">
          <p className="text-[13px] font-medium tracking-[0.14em] text-muted">{lifeCopy(locale).today}</p>
          <ul className="mt-4 space-y-3">
            {progressRows(locale, points, exercisePercent, guide.exercisesToday, {
              ...shown,
              walk: showWalk,
              plank: showPlank,
              fast: shown.fast || points.fast > 0,
            }).map((row) => (
              <li key={row.label} className="flex items-center justify-between gap-3">
                <p className="flex items-center gap-2 text-[15px] font-semibold">
                  {row.label}
                  {row.percent >= 100 ? <span className="flex h-5 w-5 items-center justify-center rounded-full bg-lime text-graphite" aria-hidden="true"><Icon name="check" className="h-3 w-3" /></span> : null}
                </p>
                <p className="text-[15px] font-semibold tabular-nums text-lime">{row.percent}%</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {!ready ? null : stats.total === 0 ? (
        <section className="mt-8">
          <h2 className="text-[24px] font-semibold">{stateCopy(locale).progressEmptyTitle}</h2>
          <p className="mt-2 text-[16px] text-muted">{stateCopy(locale).progressEmptyBody}</p>
        </section>
      ) : (
        <>
          <div className={marks.length > 0 ? "mt-6 grid gap-3 md:grid-cols-2" : "mt-6"}>
          <section className="rounded-[20px] bg-surface p-5 text-center">
            <p className="text-[13px] font-medium tracking-[0.14em] text-muted">{labels.journey}</p>
            <div className="relative mx-auto mt-4 h-36 w-36">
              <svg viewBox="0 0 120 120" className="h-full w-full" aria-hidden="true">
                <circle cx="60" cy="60" r="46" fill="none" stroke="currentColor" strokeOpacity="0.15" strokeWidth="8" />
                <circle cx="60" cy="60" r="46" fill="none" stroke="var(--color-lime)" strokeWidth="8" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <p className="text-[40px] font-semibold leading-none">{stats.total}</p>
                <p className="mt-1 text-[12px] text-muted">{guide.totalWorkouts}</p>
              </div>
            </div>
            <p className="mt-4 text-[15px] text-muted">
              {stats.hours >= 1 ? `${stats.hours}h` : format(guide.minutes, { count: stats.minutes })}
              {" · "}
              {stats.weeksActive} {guide.weeksActive}
            </p>
          </section>

          {marks.length > 0 && (
            <section className="rounded-[20px] bg-surface p-5">
              <p className="text-[13px] font-medium tracking-[0.14em] text-muted">{guide.thisWeek}</p>
              <div className="mt-4 flex justify-between">
                {marks.map((mark) => (
                  <div key={mark.dayOfWeek} className="flex flex-col items-center gap-2">
                    <span className={`h-3.5 w-3.5 rounded-full ${mark.done ? "bg-lime" : "bg-line"}`} />
                    <span className="text-[12px] text-muted">{dayLabel(locale, mark.dayOfWeek)}</span>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-[20px] font-semibold">
                {stats.thisWeek} / {marks.length}
              </p>
            </section>
          )}
          </div>

          {tracks.length > 0 && (
            <section className="mt-3 space-y-3">
              <p className="text-[13px] font-medium tracking-[0.14em] text-muted">{labels.recentDays}</p>
              {tracks.map((track) => {
                const exercise = getExercise(track.id);
                const muscle = exercise?.primaryMuscles[0];
                const latest = track.points.at(-1)?.value ?? 0;
                const value =
                  track.kind === "weight"
                    ? `${latest} ${copy.workoutUnit}`
                    : track.kind === "minutes"
                      ? format(guide.minutes, { count: latest })
                      : `${latest} ${copy.workoutReps}`;
                return (
                  <div key={track.id} className="rounded-[20px] bg-surface p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        {muscle ? <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-muted">{muscleName(locale, muscle)}</p> : null}
                        <p className="mt-1 text-[18px] font-semibold">{exerciseName(locale, track.id)}</p>
                      </div>
                      <p className="shrink-0 text-[16px] font-semibold tabular-nums">{value}</p>
                    </div>
                    <LoadBars locale={locale} points={track.points} />
                  </div>
                );
              })}
            </section>
          )}

          {!tracksLoad(goal) && (
            <p className="mt-3 text-[16px]">{labels.sessionsAreProgress}</p>
          )}

          {tracksLoad(goal) && improved && (
            <section className="mt-3 rounded-[20px] bg-surface p-5">
              <p className="text-[13px] tracking-[0.12em] text-lime">{guide.improving}</p>
              <div className="mt-3 flex items-center gap-3">
                <ExerciseScene id={improved.id} className="h-16 w-24 shrink-0" />
                <h2 className="text-[18px] font-semibold">{exerciseName(locale, improved.id)}</h2>
              </div>
              <div className="mt-4 flex items-end justify-between">
                <p>
                  <span className="block text-[13px] text-muted">{improved.start}</span>
                  <span className="text-[22px] font-semibold">{improved.current} {copy.workoutUnit}</span>
                </p>
                <p className="text-[22px] font-semibold text-ok">{format(guide.sinceStart, { value: improved.gain })}</p>
              </div>
              <Trend points={logged.find((item) => item.id === improved.id)?.points.map((point) => point.weight) ?? []} />
            </section>
          )}

          {tracksLoad(goal) && !improved && latestPoint && (
            <section className="mt-3 rounded-[20px] bg-surface p-5">
              <p className="text-[13px] text-muted">{labels.firstLogged}</p>
              <div className="mt-3 flex items-center gap-3">
                <ExerciseScene id={latestPoint.id} className="h-16 w-24 shrink-0" />
                <div>
                  <h2 className="text-[18px] font-semibold">{exerciseName(locale, latestPoint.id)}</h2>
                  <p className="mt-1 text-[16px]">
                    {latestPoint.weight} {copy.workoutUnit}
                  </p>
                  <p className="text-[14px] text-muted">{latestPoint.reps.join(" · ")}</p>
                </div>
              </div>
            </section>
          )}

          {muscles.length > 0 && (
            <section className="mt-3 rounded-[20px] bg-surface p-5">
              <p className="text-[13px] font-medium tracking-[0.14em] text-muted">{labels.distribution}</p>
              <ul className="mt-4 space-y-3">
                {muscles.map((item) => (
                  <li key={item.muscle}>
                    <div className="flex justify-between text-[14px]">
                      <span>{muscleName(locale, item.muscle)}</span>
                      <span className="text-muted">{item.sets}</span>
                    </div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-elevated">
                      <div className="h-full rounded-full bg-muscle" style={{ width: `${(item.sets / peak) * 100}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="mt-3 rounded-[20px] bg-surface p-5">
            <p className="text-[13px] font-medium tracking-[0.14em] text-muted">
              {new Date().toLocaleDateString(locale, { month: "long" })}
            </p>
            <div className="mt-4 grid grid-cols-7 gap-y-2">
              {cells.map((cell, index) => (
                <span
                  key={`${cell.date}-${index}`}
                  className={`mx-auto h-2.5 w-2.5 rounded-full ${cell.date === 0 ? "" : cell.done ? "bg-lime" : "bg-line"}`}
                />
              ))}
            </div>
            <p className="mt-4 text-[16px] font-semibold">
              {stats.thisMonth} · {guide.thisMonth}
            </p>
          </section>

        </>
      )}

      {waterOn ? (
      <section className="mt-3 rounded-[20px] bg-surface p-5">
        <p className="text-[13px] font-medium tracking-[0.14em] text-muted">{lifeCopy(locale).water}</p>
        <p className="mt-2 text-[20px] font-semibold">{format(lifeCopy(locale).waterGoalDays, { count: goalDays })}</p>
        <div className="mt-4 flex justify-between">
          {waterDays.map((day, index) => (
            <div key={day} className="flex flex-col items-center gap-1">
              <WaterBottle ratio={waterRatios[index] ?? 0} className="h-12 w-7" />
              <span className="text-[11px] text-muted">{weekdayNarrow(locale, day)}</span>
            </div>
          ))}
        </div>
      </section>
      ) : null}

      {companionRows?.overall != null ? (
      <section className="mt-3 rounded-[20px] bg-surface p-5">
        <p className="text-[13px] font-medium tracking-[0.14em] text-muted">{guide.thisWeek}</p>
        <div className="mt-4 space-y-3">
          {COMPANION_MODULES.map((name) => {
            const value = companionRows.modules[name];
            if (value == null) return null;
            const life = lifeCopy(locale);
            const label = name === "fast" ? life.fasting : name === "water" ? life.water : name === "move" ? life.move : name === "mind" ? life.mind : name === "meals" ? life.meals : life.sleep;
            return (
              <div key={name} className="flex items-center justify-between">
                <p className="text-[15px] font-semibold">{label}</p>
                <p className="text-[15px] text-muted">{value}%</p>
              </div>
            );
          })}
        </div>
        <p className="mt-4 text-[16px] font-semibold">{labels.checkinShare}</p>
        <p className="mt-1 text-[28px] font-semibold leading-none">{companionRows.overall}%</p>
        {companionTotal != null ? (
          <p className="mt-4 text-[13px] text-muted">
            {labels.allTime} · {labels.companionTotal} {companionTotal}%
          </p>
        ) : null}
      </section>
      ) : null}
    </main>
  );
}

function progressRows(
  locale: Parameters<typeof lifeCopy>[0],
  points: DayPoints,
  exercises: number,
  exerciseLabel: string,
  on: { water: boolean; walk: boolean; plank: boolean; mind: boolean; meals: boolean; sleep: boolean; fast: boolean },
): { label: string; percent: number }[] {
  const life = lifeCopy(locale);
  const rows: { label: string; percent: number }[] = [];
  if (on.water) rows.push({ label: life.water, percent: points.water });
  if (on.walk) rows.push({ label: life.move, percent: points.walk });
  if (on.plank) rows.push({ label: life.plank, percent: points.plank });
  if (on.sleep) rows.push({ label: life.sleep, percent: points.sleep });
  if (on.fast) rows.push({ label: life.fasting, percent: points.fast });
  if (on.mind) rows.push({ label: life.mind, percent: points.mind });
  if (on.meals) rows.push({ label: life.meals, percent: points.meals });
  rows.push({ label: exerciseLabel, percent: exercises });
  return rows;
}

function weekdayNarrow(locale: string, key: string): string {
  const [year, month, day] = key.split("-").map(Number);
  if (!year || !month || !day) return "";
  return new Intl.DateTimeFormat(locale, { weekday: "narrow" }).format(new Date(year, month - 1, day));
}

function LoadBars({ locale, points }: { locale: string; points: { at: number; value: number }[] }) {
  const peak = Math.max(1, ...points.map((point) => point.value));
  return (
    <div className="mt-4 flex items-end gap-2">
      {points.map((point, index) => (
        <div key={`${point.at}-${index}`} className="flex min-w-0 flex-1 flex-col items-center gap-1">
          <div className="flex h-16 w-full items-end">
            <div className="w-full rounded-t-[6px] bg-lime" style={{ height: `${Math.max(12, (point.value / peak) * 100)}%` }} />
          </div>
          <span className="text-[11px] text-muted">{new Intl.DateTimeFormat(locale, { weekday: "narrow" }).format(new Date(point.at))}</span>
        </div>
      ))}
    </div>
  );
}

function Trend({ points }: { points: number[] }) {
  if (points.length < 2) return null;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const span = Math.max(1, max - min);
  const coords = points.map((point, index) => {
    const x = (index / (points.length - 1)) * 100;
    const y = 28 - ((point - min) / span) * 24;
    return `${x},${y}`;
  });
  return (
    <svg viewBox="0 0 100 32" className="mt-4 h-16 w-full text-lime" aria-hidden="true">
      <polyline fill="none" stroke="currentColor" strokeWidth="2" points={coords.join(" ")} />
    </svg>
  );
}
