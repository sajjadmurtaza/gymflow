"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { WaterBottle } from "@/components/visuals/WaterBottle";
import { lifeCopy } from "@/i18n/lifestyle";
import { useCopy } from "@/i18n/client";
import {
  WATER_GOAL_ML,
  addWater,
  bottleRatio,
  consumedToday,
  formatAmount,
  formatLiters,
  loadWater,
  removeWater,
  type WaterEntry,
} from "@/services/lifestyle";
import { onSaved } from "@/services/saved";

export default function HydrationPage() {
  const { copy: app, href, locale } = useCopy();
  const copy = lifeCopy(locale);
  const [entries, setEntries] = useState<WaterEntry[]>([]);
  const [custom, setCustom] = useState("300");
  const [note, setNote] = useState("");

  async function refresh() {
    setEntries(await loadWater());
  }

  useEffect(() => {
    let live = true;
    void loadWater().then((rows) => {
      if (live) setEntries(rows);
    });
    const stop = onSaved(() => {
      void loadWater().then((rows) => {
        if (live) setEntries(rows);
      });
    });
    return () => {
      live = false;
      stop();
    };
  }, []);

  const drank = consumedToday(entries);
  const left = Math.max(0, WATER_GOAL_ML - drank);
  const today = entries.filter((entry) => entry.timestamp >= new Date(new Date().setHours(0, 0, 0, 0)).getTime());

  async function log(amountMl: number) {
    if (!Number.isFinite(amountMl) || amountMl <= 0 || amountMl > 2000) return;
    await addWater(amountMl);
    await refresh();
    setNote(copy.added.replace("{amount}", formatAmount(amountMl)));
    window.setTimeout(() => setNote(""), 1600);
  }

  return (
    <main className="px-5 pb-10 pt-2">
      <Link href={href("/")} className="text-[15px] text-muted">
        {app.homeToday}
      </Link>
      <h1 className="mt-4 text-[32px] font-semibold">{copy.water}</h1>
      <div className="mt-6 flex flex-col items-center text-ink">
        <WaterBottle ratio={bottleRatio(drank)} detailed className="h-64 w-36" />
        <p className="mt-4 text-[40px] font-semibold leading-none">{formatLiters(drank, 2)}</p>
        <p className="mt-2 text-[16px] text-muted">/ {formatLiters(WATER_GOAL_ML, 2)}</p>
        <p className="mt-2 text-[15px] text-muted">
          {left === 0 ? copy.goalReached : copy.remaining.replace("{amount}", formatAmount(left))}
        </p>
        {note && <p className="mt-2 text-[15px] text-ok">{note}</p>}
      </div>
      <div className="mt-6 grid grid-cols-2 gap-2">
        {[250, 500].map((amount) => (
          <button
            key={amount}
            type="button"
            onClick={() => void log(amount)}
            className="h-14 rounded-[14px] bg-lime text-[17px] font-semibold text-graphite"
          >
            +{amount}
          </button>
        ))}
      </div>
      <form
        className="mt-3 flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          void log(Number(custom));
        }}
      >
        <input
          inputMode="numeric"
          value={custom}
          onChange={(event) => setCustom(event.target.value)}
          className="h-14 min-w-0 flex-1 rounded-[14px] bg-surface px-4 text-[17px] outline-none"
        />
        <button type="submit" className="h-14 rounded-[14px] bg-surface px-5 text-[16px] font-semibold">
          +
        </button>
      </form>
      <ul className="mt-8 space-y-2">
        {today.map((entry) => (
          <li key={entry.id} className="flex items-center justify-between rounded-[14px] bg-surface px-4 py-3">
            <span className="text-[15px] text-muted">
              {new Date(entry.timestamp).toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit" })}
            </span>
            <span className="text-[16px] font-semibold">{formatLiters(entry.amountMl)}</span>
            <button type="button" onClick={() => void removeWater(entry.id).then(refresh)} className="text-[14px] text-muted">
              ×
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}
