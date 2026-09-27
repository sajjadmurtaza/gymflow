"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCopy } from "@/i18n/client";
import { lifeCopy } from "@/i18n/lifestyle";
import { dayKey } from "@/services/day";
import { DEFAULT_SLEEP, loadSleep, markWind, saveSleep, windMarked, type SleepPreferences } from "@/services/lifestyle";

export default function EveningPage() {
  const { href, locale } = useCopy();
  const copy = lifeCopy(locale);
  const [prefs, setPrefs] = useState<SleepPreferences>(DEFAULT_SLEEP);
  const [done, setDone] = useState(false);

  useEffect(() => {
    void Promise.all([loadSleep(), windMarked(dayKey())]).then(([saved, marked]) => {
      setPrefs(saved);
      setDone(marked);
    });
  }, []);

  async function update(next: SleepPreferences) {
    setPrefs(await saveSleep(next));
  }

  return (
    <main className="px-5 pb-8 pt-12">
      <p className="text-[13px] font-medium tracking-[0.14em] text-muted">{copy.windDown}</p>
      <h1 className="mt-2 text-[32px] font-semibold">{copy.bedtime}</h1>
      <input
        type="time"
        value={prefs.bedtime}
        aria-label={copy.bedtime}
        onChange={(event) => void update({ ...prefs, bedtime: event.target.value || prefs.bedtime })}
        className="mt-6 h-14 w-full rounded-[14px] bg-surface px-4 text-[17px]"
      />
      <p className="mt-10 text-[13px] font-medium tracking-[0.14em] text-muted">{copy.eveningTitle}</p>
      <div className="mt-3 space-y-2">
        {(
          [
            ["windDown", copy.optWind],
            ["lateMeal", copy.optLate],
            ["prepareWorkout", copy.optPrepare],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => void update({ ...prefs, [key]: !prefs[key] })}
            className={`flex min-h-14 w-full items-center gap-3 rounded-[16px] px-4 text-left text-[16px] font-semibold ${
              prefs[key] ? "bg-lime text-graphite" : "bg-surface text-ink"
            }`}
          >
            <span aria-hidden="true">{prefs[key] ? "●" : "○"}</span>
            {label}
          </button>
        ))}
      </div>
      {prefs.lateMeal && <p className="mt-4 text-[15px] text-muted">{copy.lateMealNote}</p>}
      {prefs.prepareWorkout && <p className="mt-3 text-[15px] text-muted">{copy.prepareNote}</p>}
      <Link
        href={href("/breathe")}
        className="mt-8 flex h-14 items-center justify-center rounded-[20px] bg-lime text-[17px] font-semibold text-graphite"
      >
        {copy.mind}
      </Link>
      <button
        type="button"
        disabled={done}
        onClick={() => void markWind(dayKey()).then(() => setDone(true))}
        className="mt-3 h-14 w-full rounded-[20px] bg-surface text-[17px] font-semibold disabled:opacity-40"
      >
        {copy.doneToday}
      </button>
    </main>
  );
}