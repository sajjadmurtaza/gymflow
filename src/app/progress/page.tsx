"use client";

import { useEffect, useState } from "react";
import { exerciseName, format } from "@/i18n";
import { useCopy } from "@/i18n/client";
import type { WorkoutSession } from "@/types";
import { summarizeSessions } from "@/services/stats";
import { loadHistory } from "@/services/storage";

export default function ProgressPage() {
  const { copy, guide, flow, locale } = useCopy();
  const [history, setHistory] = useState<WorkoutSession[]>([]);

  useEffect(() => {
    loadHistory().then(setHistory);
  }, []);

  const stats = summarizeSessions(history);
  const best = bestExercise(history);

  return (
    <main className="px-5 pb-8 pt-12">
      <h1 className="text-[32px] font-semibold">{copy.progressTitle}</h1>
      <p className="mt-8 text-[13px] font-medium tracking-[0.14em] text-muted">{guide.historyTitle}</p>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <Stat value={String(stats.total)} label={guide.totalWorkouts} />
        <Stat value={String(stats.hours)} label={guide.hoursTrained} />
        <Stat value={String(stats.weeksActive)} label={guide.weeksActive} />
        <Stat value={String(stats.thisMonth)} label={guide.thisMonth} />
      </div>
      <p className="mt-6 text-[15px] text-muted">
        {guide.thisWeek}: {stats.thisWeek}
      </p>
      {best ? (
        <section className="mt-6 rounded-[20px] bg-surface p-5">
          <p className="text-[13px] tracking-[0.12em] text-muted">{guide.improving}</p>
          <h2 className="mt-2 text-[17px] font-semibold">{exerciseName(locale, best.id)}</h2>
          <p className="mt-4 text-[22px] font-semibold text-ok">
            {format(guide.sinceStart, { value: best.gain })}
          </p>
          <p className="mt-2 text-[14px] text-muted">
            {best.start} {copy.workoutUnit} · {best.current} {copy.workoutUnit}
          </p>
        </section>
      ) : (
        <p className="mt-6 text-[15px] text-muted">{flow.noHistory}</p>
      )}
    </main>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-[20px] bg-surface p-5">
      <p className="text-4xl font-semibold tabular-nums">{value}</p>
      <p className="mt-1 text-muted">{label}</p>
    </div>
  );
}

function bestExercise(history: WorkoutSession[]): { id: string; start: number; current: number; gain: number } | null {
  const weights = new Map<string, number[]>();
  for (const session of [...history].sort(
    (a, b) => new Date(a.completedAt ?? 0).getTime() - new Date(b.completedAt ?? 0).getTime(),
  )) {
    for (const log of session.exercises) {
      const top = Math.max(0, ...log.sets.map((set) => set.weightKg));
      if (top <= 0) continue;
      const list = weights.get(log.performedExerciseId) ?? [];
      list.push(top);
      weights.set(log.performedExerciseId, list);
    }
  }
  let winner: { id: string; start: number; current: number; gain: number } | null = null;
  for (const [id, series] of weights) {
    const start = series[0] ?? 0;
    const current = series[series.length - 1] ?? 0;
    const gain = Math.round((current - start) * 10) / 10;
    if (!winner || gain > winner.gain) winner = { id, start, current, gain };
  }
  return winner;
}
