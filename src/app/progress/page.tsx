"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/ui/chrome";
import { MuscleMap } from "@/components/visuals/MuscleMap";
import { TrainingHeatmap } from "@/components/visuals/TrainingHeatmap";
import { WaterBottle } from "@/components/visuals/WaterBottle";
import { exerciseName, format } from "@/i18n";
import { useCopy } from "@/i18n/client";
import { lifeCopy } from "@/i18n/lifestyle";
import { progressCopy } from "@/i18n/progress";
import { stateCopy } from "@/i18n/states";
import type { Program, WorkoutSession } from "@/types";
import {
  calendarWeekKeys,
  companionForName,
  DEFAULT_COMPANION,
  earliestSummaryDate,
  loadCompanionAggregate,
  loadCompanionPrefs,
  loadDailySummaries,
  modulePace,
  share,
  showAllTime,
  trendDateKeys,
  weekChange,
  weekGlance,
  weeklyPercents,
  type CompanionAggregate,
  type CompanionModule,
  type CompanionPreferences,
  type DailySummary,
  type DayMark,
} from "@/services/companion";
import { dayKey } from "@/services/day";
import {
  dayWaterRatios,
  loadWaterSince,
  type WaterEntry,
} from "@/services/lifestyle";
import {
  exerciseBests,
  loggedExercises,
  recentTracks,
  yearHeat,
  type TrackKind,
} from "@/services/progress-view";
import { plannedWeek } from "@/services/recommendations";
import { onSaved } from "@/services/saved";
import { weekStreak, weekTraining } from "@/services/stats";
import { loadHistory, loadProfile, loadProgram } from "@/services/storage";

export default function ProgressPage() {
  const { copy, guide, flow, href, locale } = useCopy();
  const labels = progressCopy(locale);
  const [history, setHistory] = useState<WorkoutSession[]>([]);
  const [program, setProgram] = useState<Program | null>(null);
  const [summaries, setSummaries] = useState<DailySummary[]>([]);
  const [aggregate, setAggregate] = useState<CompanionAggregate>({
    id: "local",
    eligible: 0,
    completed: 0,
  });
  const [earliest, setEarliest] = useState<string | null>(null);
  const [prefs, setPrefs] = useState<CompanionPreferences>(DEFAULT_COMPANION);
  const [water, setWater] = useState<WaterEntry[]>([]);
  const [ready, setReady] = useState(false);
  const [hasProfile, setHasProfile] = useState<boolean | null>(null);

  useEffect(() => {
    let live = true;
    const load = () => {
      const today = new Date();
      const trend = trendDateKeys(today);
      void Promise.all([
        loadHistory(),
        loadProgram(),
        loadProfile(),
        loadWaterSince(localMidnight(calendarWeekKeys(today)[0]).getTime()),
        loadDailySummaries(trend),
        loadCompanionAggregate(),
        loadCompanionPrefs(),
        earliestSummaryDate(),
      ]).then(
        ([sessions, saved, profile, entries, rows, total, choices, first]) => {
          if (!live) return;
          setHistory(sessions);
          setProgram(saved ?? null);
          setHasProfile(Boolean(profile));
          setWater(entries);
          setSummaries(rows);
          setAggregate(total);
          setPrefs(companionForName(choices, profile?.name, profile?.muslim));
          setEarliest(first);
          setReady(true);
        },
      );
    };
    load();
    const stop = onSaved(load);
    return () => {
      live = false;
      stop();
    };
  }, [locale]);

  const now = new Date();
  const glance = weekGlance(summaries, now);
  const weekRows = summaries.filter(
    (row) =>
      row.date >= glance.start &&
      row.date <= glance.end &&
      row.date <= dayKey(now),
  );
  const paces = modulePace(weekRows).filter(
    (pace) => pace.done > 0 || prefs[pace.name],
  );
  const firstWeek = earliest == null || earliest >= glance.start;
  const delta = firstWeek ? null : weekChange(summaries, now);
  const life = lifeCopy(locale);
  const waterDays = calendarWeekKeys(now);
  const waterRatios = dayWaterRatios(water, waterDays);
  const waterGoals = waterRatios.filter((ratio) => ratio >= 1).length;
  const trained = weekTraining(history, now);
  const streak = weekStreak(history, now);
  const heat = yearHeat(history, now);
  const lifts = exerciseBests(history);
  const planned = plannedWeek(program?.days ?? [], history, now).length;
  const tracks = recentTracks(history);
  const logged = loggedExercises(history);
  const trend = weeklyPercents(summaries, now);
  const lifetime = share(aggregate.completed, aggregate.eligible);
  const showLifetime =
    showAllTime(earliest, glance.start, aggregate.eligible) && lifetime != null;

  return (
    <main className="px-5 pb-4 pt-2">
      <PageHeader title={copy.progressTitle} />
      {ready && hasProfile === false ? (
        <section className="mt-6 rounded-[20px] bg-surface p-5">
          <h2 className="text-[22px] font-semibold">{guide.onboardTitle}</h2>
          <p className="mt-2 text-[15px] text-muted">{guide.onboardBody}</p>
          <Link
            href={href("/")}
            className="mt-5 flex h-14 items-center justify-center rounded-[20px] bg-lime text-[17px] font-semibold text-graphite"
          >
            {flow.continue}
          </Link>
        </section>
      ) : null}
      {ready && hasProfile ? (
        <>
          <section className="mt-6 rounded-[20px] bg-surface p-5">
            <p className="text-[13px] font-medium tracking-[0.14em] text-muted">
              {labels.yourWeek}
            </p>
            <p className="mt-1 text-[14px] text-muted">
              {weekRange(locale, glance.start, glance.end)}
            </p>
            {firstWeek ? (
              <p className="mt-4 text-[16px] font-semibold">
                {labels.firstWeek}
              </p>
            ) : null}
            {glance.completed > 0 && glance.percent != null ? (
              <>
                <p className="mt-3 text-[48px] font-semibold leading-none tabular-nums">
                  {glance.percent}%
                </p>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-elevated">
                  <div
                    className="h-full rounded-full bg-lime"
                    style={{ width: `${glance.percent}%` }}
                  />
                </div>
                <p className="mt-3 text-[16px]">
                  {format(labels.checkinCount, {
                    done: glance.completed,
                    total: glance.eligible,
                  })}
                </p>
              </>
            ) : null}
            <div className="mt-5 flex justify-between">
              {glance.days.map((day) => (
                <div
                  key={day.date}
                  className="flex flex-col items-center gap-2"
                >
                  <DayDot mark={day.mark} />
                  <span className="text-[12px] text-muted">
                    {weekdayNarrow(locale, day.date)}
                  </span>
                </div>
              ))}
            </div>
            {delta != null ? (
              <p className="mt-4 text-[14px] text-muted">
                {labels.versus}
                <span className="mt-1 block text-[16px] font-semibold text-ink">
                  {format(labels.pointsDelta, {
                    count: delta > 0 ? `+${delta}` : delta,
                  })}
                </span>
              </p>
            ) : null}
          </section>

          {paces.length > 0 ? (
            <section className="mt-3 rounded-[20px] bg-surface p-5">
              <p className="text-[13px] font-medium tracking-[0.14em] text-muted">
                {labels.dailyCompanion}
              </p>
              {paces.every((pace) => pace.percent == null) ? (
                <p className="mt-4 text-[15px] text-muted">
                  {labels.noCheckins}
                </p>
              ) : (
                <ul className="mt-4 space-y-5">
                  {paces.map((pace) => (
                    <li key={pace.name}>
                      <p className="text-[16px] font-semibold">
                        {moduleLabel(life, pace.name)}
                      </p>
                      {pace.percent == null ? (
                        <p className="mt-1 text-[14px] text-muted">
                          {labels.noCheckins}
                        </p>
                      ) : (
                        <>
                          <div className="mt-2 flex items-center gap-3">
                            <div className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-elevated">
                              <div
                                className="h-full rounded-full bg-lime"
                                style={{ width: `${pace.percent}%` }}
                              />
                            </div>
                            <span className="w-12 shrink-0 text-right text-[15px] font-semibold tabular-nums text-lime">
                              {pace.percent}%
                            </span>
                          </div>
                          <p className="mt-1 text-[13px] text-muted">
                            {format(labels.eligibleDays, {
                              done: pace.done,
                              total: pace.eligible,
                            })}
                          </p>
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ) : null}

          {prefs.water ? (
            <section className="mt-3 rounded-[20px] bg-surface p-5">
              <p className="text-[13px] font-medium tracking-[0.14em] text-muted">
                {life.water}
              </p>
              {waterGoals > 0 ? (
                <>
                  <p className="mt-3 text-[16px] font-semibold">
                    {labels.goalLine}
                  </p>
                  <p className="mt-1 text-[22px] font-semibold tabular-nums">
                    {format(labels.dayCount, {
                      done: waterGoals,
                      total: waterDays.length,
                    })}
                  </p>
                </>
              ) : (
                <p className="mt-3 text-[15px] text-muted">
                  {labels.noCheckins}
                </p>
              )}
              <div className="mt-4 flex justify-between">
                {waterDays.map((day, index) => (
                  <div key={day} className="flex flex-col items-center gap-1">
                    <WaterBottle
                      ratio={waterRatios[index] ?? 0}
                      className="h-12 w-7"
                    />
                    <span className="text-[11px] text-muted">
                      {weekdayNarrow(locale, day)}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          <section className="mt-3 rounded-[20px] bg-surface p-5">
            <p className="text-[13px] font-medium tracking-[0.14em] text-muted">
              {labels.training}
            </p>
            {trained.workouts === 0 ? (
              <p className="mt-3 text-[16px] text-muted">
                {stateCopy(locale).progressEmptyBody}
              </p>
            ) : (
              <>
                <p className="mt-3 text-[22px] font-semibold">
                  {planned > 0
                    ? format(labels.workoutOf, {
                        done: trained.workouts,
                        planned,
                      })
                    : format(labels.workoutCount, { count: trained.workouts })}
                </p>
                <p className="mt-2 text-[16px] text-muted">
                  {format(labels.exerciseCount, { count: trained.exercises })}
                  {" · "}
                  {trained.minutes >= 60
                    ? format(labels.clock, {
                        hours: Math.floor(trained.minutes / 60),
                        minutes: trained.minutes % 60,
                      })
                    : format(guide.minutes, { count: trained.minutes })}
                </p>
              </>
            )}
            {tracks.length > 0 ? (
              <ul className="mt-5 space-y-5">
                {tracks.map((track) => {
                  const latest = track.points.at(-1)?.value ?? 0;
                  const best = Math.max(
                    ...track.points.map((point) => point.value),
                  );
                  const reps = lastReps(logged, track.id);
                  return (
                    <li key={track.id}>
                      <p className="text-[18px] font-semibold">
                        {exerciseName(locale, track.id)}
                      </p>
                      <div className="mt-2 flex gap-6">
                        <p>
                          <span className="block text-[13px] text-muted">
                            {labels.last}
                          </span>
                          <span className="text-[16px] font-semibold tabular-nums">
                            {trackValue(
                              track.kind,
                              latest,
                              reps,
                              copy.workoutUnit,
                              copy.workoutReps,
                              guide.minutes,
                            )}
                          </span>
                        </p>
                        {track.kind === "weight" && track.points.length > 1 ? (
                          <p>
                            <span className="block text-[13px] text-muted">
                              {labels.best}
                            </span>
                            <span className="text-[16px] font-semibold tabular-nums">
                              {best} {copy.workoutUnit}
                            </span>
                          </p>
                        ) : null}
                      </div>
                      {track.points.length < 2 ? (
                        <p className="mt-2 text-[14px] text-muted">
                          {labels.startTrend}
                        </p>
                      ) : (
                        <Trend
                          values={track.points.map((point) => point.value)}
                        />
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </section>

          <TrainingHeatmap
            cells={heat}
            label={labels.yearTraining}
            streak={
              streak > 0 ? format(labels.weekStreak, { count: streak }) : ""
            }
          />

          <MuscleMap sessions={history} locale={locale} copy={labels} />

          {lifts.length > 0 ? (
            <section className="mt-3 rounded-[20px] bg-surface p-5">
              <p className="text-[13px] font-medium tracking-[0.14em] text-muted">
                {labels.estimated1rm}
              </p>
              <ul className="mt-4 space-y-3">
                {lifts.map((row) => (
                  <li
                    key={row.id}
                    className="flex items-baseline justify-between gap-3"
                  >
                    <p className="min-w-0 truncate text-[16px] font-semibold">
                      {exerciseName(locale, row.id)}
                    </p>
                    <p className="shrink-0 tabular-nums text-lime">
                      {row.kg} {copy.workoutUnit}
                      <span className="ms-2 text-[13px] font-medium text-muted">
                        {row.weightKg}×{row.reps}
                      </span>
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {trend.length > 1 ? (
            <section className="mt-3 rounded-[20px] bg-surface p-5">
              <p className="text-[13px] font-medium tracking-[0.14em] text-muted">
                {labels.weeklyTrend}
              </p>
              <PercentLine points={trend.map((point) => point.percent)} />
              <ul className="mt-3 space-y-1">
                {trend.map((point) => (
                  <li
                    key={point.start}
                    className="flex justify-between text-[14px]"
                  >
                    <span className="text-muted">
                      {shortDay(locale, point.start)}
                    </span>
                    <span className="font-semibold tabular-nums">
                      {point.percent}%
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section className="mt-3 rounded-[20px] bg-surface p-5">
            <p className="text-[13px] font-medium tracking-[0.14em] text-muted">
              {labels.allTime}
            </p>
            {showLifetime ? (
              <>
                <p className="mt-3 text-[40px] font-semibold leading-none tabular-nums">
                  {lifetime}%
                </p>
                <p className="mt-2 text-[15px] text-muted">
                  {labels.ofEligible}
                </p>
                {earliest ? (
                  <p className="mt-2 text-[14px] text-muted">
                    {format(labels.since, {
                      when: monthYear(locale, earliest),
                    })}
                  </p>
                ) : null}
              </>
            ) : (
              <p className="mt-3 text-[16px] font-semibold">
                {labels.building}
              </p>
            )}
          </section>
        </>
      ) : null}
    </main>
  );
}

function moduleLabel(
  life: ReturnType<typeof lifeCopy>,
  name: CompanionModule,
): string {
  if (name === "fast") return life.fasting;
  if (name === "water") return life.water;
  if (name === "move") return life.move;
  if (name === "mind") return life.mind;
  if (name === "meals") return life.meals;
  if (name === "azkar") return life.azkar;
  return life.sleep;
}

function lastReps(
  logged: ReturnType<typeof loggedExercises>,
  id: string,
): number {
  const point = logged.find((item) => item.id === id)?.points.at(-1);
  if (!point || point.reps.length === 0) return 0;
  return Math.max(...point.reps);
}

function trackValue(
  kind: TrackKind,
  value: number,
  reps: number,
  unit: string,
  repLabel: string,
  minutes: string,
): string {
  if (kind === "minutes") return format(minutes, { count: value });
  if (kind === "reps") return `${value} ${repLabel}`;
  return reps > 0 ? `${value} ${unit} × ${reps}` : `${value} ${unit}`;
}

function weekRange(locale: string, start: string, end: string): string {
  const style = new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
  });
  return `${style.format(parseKey(start))} – ${style.format(parseKey(end))}`;
}

function shortDay(locale: string, key: string): string {
  return new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
  }).format(parseKey(key));
}

function monthYear(locale: string, key: string): string {
  return new Intl.DateTimeFormat(locale, {
    month: "long",
    year: "numeric",
  }).format(parseKey(key));
}

function localMidnight(key: string): Date {
  return new Date(
    Number(key.slice(0, 4)),
    Number(key.slice(5, 7)) - 1,
    Number(key.slice(8, 10)),
  );
}

function parseKey(key: string): Date {
  return new Date(
    Number(key.slice(0, 4)),
    Number(key.slice(5, 7)) - 1,
    Number(key.slice(8, 10)),
    12,
  );
}

function weekdayNarrow(locale: string, key: string): string {
  return new Intl.DateTimeFormat(locale, { weekday: "narrow" }).format(
    parseKey(key),
  );
}

function DayDot({ mark }: { mark: DayMark }) {
  if (mark === "full")
    return <span className="h-3.5 w-3.5 rounded-full bg-lime" />;
  if (mark === "part")
    return (
      <span className="h-3.5 w-3.5 rounded-full bg-lime/40 ring-2 ring-lime" />
    );
  if (mark === "open")
    return <span className="h-3.5 w-3.5 rounded-full ring-2 ring-line" />;
  return <span className="h-2 w-2 rounded-full bg-line" />;
}

function Trend({ values }: { values: number[] }) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(1, max - min);
  const spots = values.map((value, index) => {
    const x = (index / (values.length - 1)) * 100;
    const y = 28 - ((value - min) / span) * 24;
    return { x, y };
  });
  return (
    <svg
      viewBox="0 0 100 32"
      className="mt-3 h-16 w-full text-lime"
      aria-hidden="true"
    >
      <polyline
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        points={spots.map((spot) => `${spot.x},${spot.y}`).join(" ")}
      />
      {spots.map((spot, index) => (
        <circle
          key={`${spot.x}-${index}`}
          cx={spot.x}
          cy={spot.y}
          r="1.6"
          fill="currentColor"
        />
      ))}
    </svg>
  );
}

function PercentLine({ points }: { points: number[] }) {
  const spots = points.map((point, index) => {
    const x = (index / (points.length - 1)) * 100;
    const y = 32 - (Math.min(100, Math.max(0, point)) / 100) * 28;
    return { x, y };
  });
  return (
    <svg
      viewBox="0 0 100 36"
      className="mt-4 h-20 w-full text-lime"
      aria-hidden="true"
    >
      <polyline
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        points={spots.map((spot) => `${spot.x},${spot.y}`).join(" ")}
      />
      {spots.map((spot, index) => (
        <circle
          key={`${spot.x}-${index}`}
          cx={spot.x}
          cy={spot.y}
          r="1.8"
          fill="currentColor"
        />
      ))}
    </svg>
  );
}
