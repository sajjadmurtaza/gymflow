"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/ui/chrome";
import { ExerciseScene } from "@/components/visuals/ExerciseScene";
import { WaterBottle } from "@/components/visuals/WaterBottle";
import { exerciseName, format, muscleName } from "@/i18n";
import { progressCopy } from "@/i18n/progress";
import { stateCopy } from "@/i18n/states";
import { useCopy } from "@/i18n/client";
import type { Goal, Program, WorkoutSession } from "@/types";
import { plannedWeek } from "@/services/recommendations";
import { loggedExercises, monthCells, mostImproved, muscleBars, tracksLoad } from "@/services/progress-view";
import { summarizeSessions } from "@/services/stats";
import { recentDayKeys } from "@/services/day";
import { dayChecks, dayWaterRatios, goalDaysReached, loadWater } from "@/services/lifestyle";
import { COMPANION_MODULES, loadCompanionAggregate, loadCompanionPrefs, loadDailySummaries, share, weekDateKeys, weekShares } from "@/services/companion";
import { lifeCopy } from "@/i18n/lifestyle";
import { loadHistory, loadProfile, loadProgram } from "@/services/storage";

function dayLabel(locale: string, dayOfWeek: number): string {
  const monday = new Date(2026, 0, 5);
  monday.setDate(5 + dayOfWeek);
  return new Intl.DateTimeFormat(locale, { weekday: "narrow" }).format(monday);
}

export default function ProgressPage() {
  const { copy, guide, locale } = useCopy();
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
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const days = recentDayKeys(new Date());
    void dayChecks(Date.now()).then(() =>
      Promise.all([loadHistory(), loadProgram(), loadProfile(), loadWater(), loadDailySummaries(weekDateKeys(new Date())), loadCompanionAggregate(), loadCompanionPrefs()]),
    ).then(([sessions, saved, profile, water, summaries, aggregate, prefs]) => {
        setHistory(sessions);
        setProgram(saved ?? null);
        setGoal(profile?.goal ?? "muscle_gain");
        setCompanionRows(weekShares(summaries));
        setCompanionTotal(share(aggregate.completed, aggregate.eligible));
        setWaterOn(prefs.water);
        setWaterDays(days);
        setWaterRatios(dayWaterRatios(water, days));
        setGoalDays(goalDaysReached(water));
        setReady(true);
      });
  }, [locale]);

  const stats = summarizeSessions(history);
  const logged = loggedExercises(history);
  const improved = mostImproved(logged);
  const latestPoint = logged
    .flatMap((exercise) => exercise.points.map((point) => ({ id: exercise.id, ...point })))
    .sort((a, b) => b.at - a.at)[0];
  const muscles = muscleBars(history);
  const peak = Math.max(1, ...muscles.map((item) => item.sets));
  const marks = plannedWeek(program?.days ?? [], history);
  const cells = monthCells(history);

  return (
    <main className="px-5 pb-8 pt-2">
      <PageHeader title={copy.progressTitle} />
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

function weekdayNarrow(locale: string, key: string): string {
  const [year, month, day] = key.split("-").map(Number);
  if (!year || !month || !day) return "";
  return new Intl.DateTimeFormat(locale, { weekday: "narrow" }).format(new Date(year, month - 1, day));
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
