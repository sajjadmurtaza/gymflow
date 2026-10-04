"use client";

import { previousLoad } from "@/services/session-plan";
import { weekDays } from "@/services/stats";
import type { WorkoutDay, WorkoutSession } from "@/types";

export function FloorWeek({
  names,
  now,
  marks,
  label,
  count,
  todayName,
  todayHint,
  startLabel,
  resumeLabel,
  onStart,
  inProgress,
  done,
}: {
  names: string[];
  now: Date;
  marks: { dayOfWeek: number; done: boolean }[];
  label: string;
  count: string;
  todayName: string;
  todayHint: string;
  startLabel: string;
  resumeLabel: string;
  onStart: () => void;
  inProgress: boolean;
  done: boolean;
}) {
  const days = weekDays(now);
  const planned = new Set(marks.map((mark) => mark.dayOfWeek));
  const finished = new Set(marks.filter((mark) => mark.done).map((mark) => mark.dayOfWeek));
  const todayIndex = days.findIndex((date) => date.toDateString() === now.toDateString());
  return (
    <section className="mt-4 rounded-[20px] bg-surface px-3 py-4">
      <div className="flex items-baseline justify-between px-2">
        <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-muted">{label}</p>
        <p className="text-[15px] font-semibold tabular-nums">{count}</p>
      </div>
      <div className="mt-3 grid grid-cols-7 gap-1">
        {days.map((date, index) => {
          const today = index === todayIndex;
          const name = names[index] ?? "";
          return (
            <div key={date.toISOString()} className="flex flex-col items-center gap-1.5 py-1">
              <span className={`text-[10px] uppercase tracking-[0.12em] ${today ? "text-lime" : "text-muted"}`}>{name}</span>
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-full text-[15px] font-semibold tabular-nums ${
                  today ? "bg-lime text-graphite" : "text-ink"
                }`}
              >
                {date.getDate()}
              </span>
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  finished.has(index) ? "bg-lime" : planned.has(index) ? "bg-white/25" : "bg-transparent"
                }`}
              />
            </div>
          );
        })}
      </div>
      {todayName ? (
        <div className="mt-3 flex items-center gap-3 rounded-[16px] bg-elevated px-3 py-3">
          <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] ${done ? "bg-lime text-graphite" : "bg-lime/15 text-lime"}`}>
            {done ? "✓" : inProgress ? "▶" : "+"}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted">{todayHint}</p>
            <p className="truncate text-[16px] font-semibold">{todayName}</p>
          </div>
          <button
            type="button"
            onClick={onStart}
            className="h-9 shrink-0 rounded-full bg-lime px-4 text-[14px] font-semibold text-graphite"
          >
            {inProgress ? resumeLabel : startLabel}
          </button>
        </div>
      ) : null}
    </section>
  );
}

export function LastLoads({
  day,
  history,
  nameOf,
}: {
  day: WorkoutDay;
  history: WorkoutSession[];
  nameOf: (id: string) => string;
}) {
  const rows = day.exercises
    .map((slot) => ({ id: slot.exerciseId, last: previousLoad(history, slot.exerciseId) }))
    .filter((row) => row.last);
  if (rows.length === 0) return null;
  return (
    <ul className="mt-3 space-y-2">
      {rows.map((row) => (
        <li key={row.id} className="flex items-center justify-between text-[14px]">
          <span className="min-w-0 truncate text-muted">{nameOf(row.id)}</span>
          <span className="shrink-0 tabular-nums text-lime">
            {row.last!.weightKg > 0 ? `${row.last!.weightKg} × ${row.last!.reps}` : row.last!.reps}
          </span>
        </li>
      ))}
    </ul>
  );
}
