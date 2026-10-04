"use client";

import { useState } from "react";
import { choiceClass } from "@/components/ui/chrome";
import { format, muscleName } from "@/i18n";
import type { Locale } from "@/i18n/locales";
import { muscleView, type MuscleMode } from "@/services/progress-view";
import type { WorkoutSession } from "@/types";

export function MuscleMap({
  sessions,
  locale,
  copy,
}: {
  sessions: WorkoutSession[];
  locale: Locale;
  copy: {
    muscleMap: string;
    muscleBalance: string;
    muscleFatigue: string;
    muscleIdle: string;
    daysSince: string;
  };
}) {
  const [mode, setMode] = useState<MuscleMode>("balance");
  const rows = muscleView(sessions, new Date(), mode);
  const top = Math.max(1, ...rows.map((row) => row.value));
  const modes: { id: MuscleMode; label: string }[] = [
    { id: "balance", label: copy.muscleBalance },
    { id: "fatigue", label: copy.muscleFatigue },
    { id: "idle", label: copy.muscleIdle },
  ];
  return (
    <section className="mt-3 rounded-[20px] bg-surface p-5">
      <p className="text-[13px] font-medium tracking-[0.14em] text-muted">
        {copy.muscleMap}
      </p>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {modes.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setMode(item.id)}
            className={`h-11 rounded-[14px] text-[13px] font-semibold ${choiceClass(mode === item.id)}`}
          >
            {item.label}
          </button>
        ))}
      </div>
      {rows.length > 0 ? (
        <ul className="mt-4 space-y-4">
          {rows.map((row) => (
            <li key={row.muscle}>
              <div className="flex items-baseline justify-between gap-3">
                <p className="text-[16px] font-semibold">
                  {muscleName(locale, row.muscle)}
                </p>
                <p className="text-[14px] tabular-nums text-muted">
                  {mode === "idle"
                    ? format(copy.daysSince, { count: row.value })
                    : row.value}
                </p>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-elevated">
                <div
                  className="h-full rounded-full bg-lime"
                  style={{ width: `${Math.round((row.value / top) * 100)}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
