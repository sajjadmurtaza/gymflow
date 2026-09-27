"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useWallClock } from "@/components/shell/useWallClock";
import { choiceClass } from "@/components/ui/chrome";
import { FastingDial, FastingKey } from "@/components/visuals/FastingDial";
import { FastTimeline } from "@/components/visuals/FastTimeline";
import { lifeCopy, type LifeCopy } from "@/i18n/lifestyle";
import { useCopy } from "@/i18n/client";
import {
  FAST_SCHEDULES,
  activeFast,
  clockDay,
  endFast,
  fastingClock,
  fastHours,
  fastStage,
  formatDuration,
  formatHoursMinutes,
  loadFasts,
  startFast,
  type FastPhase,
  type FastingSession,
  type FastSchedule,
} from "@/services/lifestyle";

function fastLine(copy: LifeCopy, phase: FastPhase, elapsedMs: number): string {
  const stage = fastStage(phase, elapsedMs);
  if (stage === "early") return copy.fastEarly;
  if (stage === "on") return copy.fastOn;
  if (stage === "deep") return copy.fastDeep;
  return copy.fastOpen;
}

function clockLabel(locale: string, ms: number, now: number, today: string, yesterday: string): string {
  const time = new Date(ms).toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit" });
  const day = clockDay(ms, now);
  if (day === "today") return `${today} · ${time}`;
  if (day === "yesterday") return `${yesterday} · ${time}`;
  return `${new Date(ms).toLocaleDateString(locale, { month: "short", day: "numeric" })} · ${time}`;
}

export default function FastingPage() {
  const { copy: app, href, locale } = useCopy();
  const copy = lifeCopy(locale);
  const [sessions, setSessions] = useState<FastingSession[]>([]);
  const [choice, setChoice] = useState<FastSchedule>("16:8");
  const now = useWallClock(true);

  async function refresh() {
    setSessions(await loadFasts());
  }

  useEffect(() => {
    let live = true;
    void loadFasts().then((rows) => {
      if (live) setSessions(rows);
    });
    return () => {
      live = false;
    };
  }, []);

  const current = activeFast(sessions, now);
  const clock = current ? fastingClock(current, now) : null;
  const latest = sessions[0] ? fastingClock(sessions[0], now) : null;

  return (
    <main className="px-5 pb-10 pt-2">
      <Link href={href("/")} className="text-[15px] text-muted">
        {app.homeToday}
      </Link>
      {latest?.phase === "done" && !current && <p className="mt-6 text-[20px] font-semibold text-ok">{copy.fastComplete}</p>}
      {current && clock && clock.phase !== "done" ? (
        <section className="mt-6 flex flex-col items-center">
          <div className="relative mt-4 h-72 w-72">
            <FastingDial
              progress={clock.progress}
              fastingShare={fastHours(current.type) / 24}
              phase={clock.phase === "eating" ? "eating" : "fasting"}
              className="h-full w-full text-ink"
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center px-16 text-center">
              <p className="rounded-full bg-elevated px-3 py-1 text-[13px]">{current.type}</p>
              <p className="mt-3 text-[22px] font-semibold tabular-nums text-lime">{Math.round(clock.progress * 100)}%</p>
              <p className="mt-2 text-[36px] font-semibold tabular-nums leading-none">{formatDuration(clock.remainingMs)}</p>
              <p className="mt-3 text-[15px] text-lime">{fastLine(copy, clock.phase, clock.elapsedMs)}</p>
            </div>
          </div>
          <div className="mt-5">
            <FastingKey fasting={copy.fasting} eating={copy.eating} />
          </div>
          <div className="mt-6 w-full">
            <FastTimeline
              startedAt={current.startedAt}
              fastShare={fastHours(current.type) / 24}
              now={now}
              locale={locale}
              fastingLabel={copy.fasting}
              eatingLabel={copy.eating}
            />
          </div>
          <div className="mt-6 grid w-full grid-cols-2 gap-3 text-left">
            <p>
              <span className="block text-[13px] text-muted">{copy.started}</span>
              <span className="text-[16px]">{clockLabel(locale, current.startedAt, now, copy.today, copy.yesterday)}</span>
            </p>
            <p>
              <span className="block text-[13px] text-muted">{clock.phase === "fasting" ? copy.ends : copy.closes}</span>
              <span className="text-[16px]">
                {clockLabel(
                  locale,
                  clock.phase === "fasting" ? current.plannedEndAt : clock.eatingEndsAt,
                  now,
                  copy.today,
                  copy.yesterday,
                )}
              </span>
            </p>
            <p>
              <span className="block text-[13px] text-muted">{copy.elapsed}</span>
              <span className="text-[16px]">{formatHoursMinutes(clock.elapsedMs)}</span>
            </p>
            <p>
              <span className="block text-[13px] text-muted">{copy.left}</span>
              <span className="text-[16px]">{formatHoursMinutes(clock.remainingMs)}</span>
            </p>
          </div>
          {clock.phase === "eating" && <p className="mt-4 text-[15px] text-ok">{copy.eatingOpen}</p>}
          {clock.phase === "fasting" && (
            <button
              type="button"
              onClick={() => void endFast(current.id).then(refresh)}
              className="mt-8 flex h-14 w-full items-center justify-center rounded-[20px] bg-surface text-[17px] font-semibold"
            >
              {copy.endFast}
            </button>
          )}
        </section>
      ) : (
        <section className="mt-6 flex flex-col items-center">
          <div className="relative h-64 w-64">
            <FastingDial progress={0} fastingShare={fastHours(choice) / 24} className="h-full w-full text-ink" />
            <div className="absolute inset-0 flex flex-col items-center justify-center px-12 text-center">
              <p className="rounded-full bg-elevated px-3 py-1 text-[13px] text-muted">{choice}</p>
              <p className="mt-4 text-[28px] font-semibold leading-none">{copy.startFast}</p>
            </div>
          </div>
          <div className="mt-5">
            <FastingKey fasting={copy.fasting} eating={copy.eating} />
          </div>
          <p className="mt-6 self-start text-[13px] text-muted">{copy.schedule}</p>
          <div className="mt-3 grid w-full grid-cols-3 gap-2">
            {FAST_SCHEDULES.map((schedule) => (
              <button
                key={schedule}
                type="button"
                onClick={() => setChoice(schedule)}
                className={`h-14 rounded-[14px] text-[16px] font-semibold ${choiceClass(choice === schedule)}`}
              >
                {schedule}
              </button>
            ))}
          </div>
          <p className="mt-6 w-full text-[15px] text-muted">
            {copy.now} {new Date(now).toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit" })}
          </p>
          <p className="mt-1 w-full text-[15px]">
            {copy.ends}{" "}
            {new Date(now + fastHours(choice) * 60 * 60 * 1000).toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit" })}
          </p>
          <button
            type="button"
            onClick={() => void startFast(choice).then(refresh)}
            className="mt-8 flex h-14 w-full items-center justify-center rounded-[20px] bg-lime text-[17px] font-semibold text-graphite"
          >
            {copy.startFast}
          </button>
        </section>
      )}
    </main>
  );
}
