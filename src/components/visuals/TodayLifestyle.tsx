"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useWallClock } from "@/components/shell/useWallClock";
import { FastingDial } from "@/components/visuals/FastingDial";
import { WaterBottle } from "@/components/visuals/WaterBottle";
import { format } from "@/i18n";
import { lifeCopy } from "@/i18n/lifestyle";
import { useCopy } from "@/i18n/client";
import {
  WATER_GOAL_ML,
  activeFast,
  addWater,
  bottleRatio,
  consumedToday,
  fastingClock,
  fastHours,
  formatAmount,
  formatDuration,
  formatLiters,
  loadFasts,
  loadWater,
  type FastingSession,
  type WaterEntry,
} from "@/services/lifestyle";

function clockLabel(locale: string, ms: number): string {
  return new Date(ms).toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit" });
}

export function TodayLifestyle() {
  const { href, locale } = useCopy();
  const copy = lifeCopy(locale);
  const [entries, setEntries] = useState<WaterEntry[]>([]);
  const [fasts, setFasts] = useState<FastingSession[]>([]);
  const now = useWallClock(fasts.some((session) => !session.endedAt));
  const [note, setNote] = useState("");

  useEffect(() => {
    void Promise.all([loadWater(), loadFasts()]).then(([water, sessions]) => {
      setEntries(water);
      setFasts(sessions);
    });
  }, []);

  const current = activeFast(fasts, now);

  const drank = consumedToday(entries, now);
  const left = Math.max(0, WATER_GOAL_ML - drank);
  const clock = current ? fastingClock(current, now) : null;

  async function log(amountMl: number) {
    await addWater(amountMl);
    setEntries(await loadWater());
    setNote(copy.added.replace("{amount}", formatAmount(amountMl)));
    window.setTimeout(() => setNote(""), 1600);
  }

  return (
    <div className="mt-4 space-y-3">
      <section className="rounded-[20px] bg-surface p-5">
        <div className="flex items-center gap-4">
          <Link href={href("/hydration")} className="shrink-0 text-ink">
            <WaterBottle ratio={bottleRatio(drank)} className="h-28 w-16" />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-medium tracking-[0.14em] text-muted">{copy.water}</p>
            <p className="mt-1 text-[28px] font-semibold leading-none">
              {formatLiters(drank, 2)}
              <span className="text-[16px] font-medium text-muted"> / {formatLiters(WATER_GOAL_ML, 2)}</span>
            </p>
            <p className="mt-2 text-[14px] text-muted">
              {left === 0 ? copy.goalReached : copy.remaining.replace("{amount}", formatAmount(left))}
            </p>
            {note && <p className="mt-1 text-[14px] text-ok">{note}</p>}
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          {[250, 500].map((amount) => (
            <button
              key={amount}
              type="button"
              onClick={() => void log(amount)}
              className="h-12 rounded-[14px] bg-elevated text-[16px] font-semibold"
            >
              +{amount}
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-[20px] bg-surface p-5">
        {current && clock && clock.phase !== "done" ? (
          <Link href={href("/fasting")} className="block text-center">
            <p className="text-[13px] font-medium tracking-[0.14em] text-muted">
              {clock.phase === "fasting" ? copy.fasting : copy.eating} · {current.type}
            </p>
            <div className="relative mx-auto mt-3 h-40 w-40">
              <FastingDial
                progress={clock.progress}
                fastingShare={fastHours(current.type) / 24}
                phase={clock.phase === "eating" ? "eating" : "fasting"}
                className="h-full w-full"
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <p className="text-[22px] font-semibold leading-none">{formatDuration(clock.remainingMs)}</p>
              </div>
            </div>
            <p className="mt-2 text-[14px] text-muted">{format(copy.percent, { count: Math.round(clock.progress * 100) })}</p>
            <p className="mt-3 text-[14px]">
              {clock.phase === "fasting" ? copy.ends : copy.closes}{" "}
              {clockLabel(locale, clock.phase === "fasting" ? current.plannedEndAt : clock.eatingEndsAt)}
            </p>
            <p className="mt-3 text-[15px] font-semibold text-lime">{copy.viewFast}</p>
          </Link>
        ) : (
          <Link href={href("/fasting")} className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[13px] font-medium tracking-[0.14em] text-muted">{copy.fasting}</p>
              <p className="mt-1 text-[20px] font-semibold">{copy.startFast}</p>
            </div>
            <FastingDial progress={0} fastingShare={16 / 24} className="h-16 w-16" />
          </Link>
        )}
      </section>
    </div>
  );
}
