"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCopy } from "@/i18n/client";
import { format } from "@/i18n";
import { lifeCopy } from "@/i18n/lifestyle";
import { dayKey } from "@/services/day";
import {
  SLEEP_PRESET_MINUTES,
  formatSleepMinutes,
  loadSleepCheckin,
  meetsSleepBenchmark,
  nudgeSleep,
  saveSleepCheckin,
  type SleepCheckin,
  type SleepQuality,
} from "@/services/lifestyle";

const PRESET_KEYS = ["sleepUnder6", "sleep6", "sleep7", "sleep8", "sleep9"] as const;

export default function SleepPage() {
  const { href, locale } = useCopy();
  const copy = lifeCopy(locale);
  const [minutes, setMinutes] = useState(7 * 60 + 30);
  const [quality, setQuality] = useState<SleepQuality | undefined>(undefined);
  const [saved, setSaved] = useState<SleepCheckin | undefined>(undefined);

  useEffect(() => {
    void loadSleepCheckin(dayKey()).then((entry) => {
      if (!entry) return;
      setSaved(entry);
      setMinutes(entry.durationMinutes);
      setQuality(entry.quality);
    });
  }, []);

  const loggedMet = saved ? meetsSleepBenchmark(saved.durationMinutes) : false;

  return (
    <main className="px-5 pb-8 pt-12">
      <p className="text-[13px] font-medium tracking-[0.14em] text-muted">{copy.sleep}</p>
      <h1 className="mt-2 text-[32px] font-semibold">{copy.sleepAsk}</h1>
      <div className="mt-6 flex items-center justify-between rounded-[20px] bg-surface px-4 py-5">
        <button type="button" onClick={() => setMinutes((value) => nudgeSleep(value, -15))} className="h-12 rounded-[14px] bg-elevated px-4 text-[15px] font-semibold">
          {copy.sleepLess}
        </button>
        <p className="text-[28px] font-semibold tabular-nums">{formatSleepMinutes(minutes)}</p>
        <button type="button" onClick={() => setMinutes((value) => nudgeSleep(value, 15))} className="h-12 rounded-[14px] bg-elevated px-4 text-[15px] font-semibold">
          {copy.sleepMore}
        </button>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {SLEEP_PRESET_MINUTES.map((preset, index) => {
          const key = PRESET_KEYS[index] ?? "sleep7";
          return (
            <button
              key={preset}
              type="button"
              onClick={() => setMinutes(preset)}
              className={`h-12 rounded-[14px] text-[15px] font-semibold ${minutes === preset ? "bg-lime text-graphite" : "bg-surface text-ink"}`}
            >
              {copy[key]}
            </button>
          );
        })}
      </div>
      <p className="mt-8 text-[13px] text-muted">{copy.sleepFeel}</p>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {(["restless", "okay", "rested"] as const).map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setQuality(option)}
            className={`h-12 rounded-[14px] text-[14px] font-semibold ${quality === option ? "bg-lime text-graphite" : "bg-surface text-ink"}`}
          >
            {copy[option]}
          </button>
        ))}
      </div>
      <button
        type="button"
        className="mt-8 h-14 w-full rounded-[20px] bg-lime text-[17px] font-semibold text-graphite"
        onClick={() => {
          const day = dayKey();
          const entry: SleepCheckin = { id: day, date: day, durationMinutes: minutes, quality, loggedAt: Date.now() };
          void saveSleepCheckin(entry).then(setSaved);
        }}
      >
        {copy.logSleep}
      </button>
      {saved && (
        <section className="mt-6 rounded-[20px] bg-surface p-5 text-center">
          <p className="text-[28px] font-semibold">{formatSleepMinutes(saved.durationMinutes)}</p>
          <p className="mt-2 text-[15px] text-muted">{format(copy.sleepLogged, { duration: formatSleepMinutes(saved.durationMinutes) })}</p>
          <p className="mt-3 text-[17px] font-semibold">{loggedMet ? copy.sleepMark : copy.sleepUnder}</p>
          {!loggedMet && <p className="mt-2 text-[15px] text-muted">{copy.sleepPace}</p>}
          {saved.quality && <p className="mt-2 text-[15px] text-muted">{copy[saved.quality]}</p>}
        </section>
      )}
      <Link href={href("/evening")} className="mt-6 block text-[15px] text-muted">
        {copy.windLink}
      </Link>
    </main>
  );
}
