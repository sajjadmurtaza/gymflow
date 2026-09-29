"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useWallClock } from "@/components/shell/useWallClock";
import { choiceClass } from "@/components/ui/chrome";
import { FastingDial, FastingKey } from "@/components/visuals/FastingDial";
import { FastTimeline } from "@/components/visuals/FastTimeline";
import { format } from "@/i18n";
import { lifeCopy } from "@/i18n/lifestyle";
import { useCopy } from "@/i18n/client";
import { teachCopy } from "@/i18n/teach";
import {
  DEFAULT_FAST_HOURS,
  FAST_SCHEDULES,
  activeFast,
  clampFastHours,
  clockDay,
  cancelFast,
  endFast,
  fastingClock,
  fastHours,
  fastSpanHours,
  formatHoursMinutes,
  loadFasts,
  presetForHours,
  startFastHours,
  type FastingSession,
} from "@/services/lifestyle";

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
  const [hours, setHours] = useState(DEFAULT_FAST_HOURS);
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
          <div className="relative mt-4 h-80 w-80">
            <FastingDial
              progress={clock.progress}
              fastingShare={fastSpanHours(current) / 24}
              phase={clock.phase === "eating" ? "eating" : "fasting"}
              className="h-full w-full text-ink"
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center px-16 text-center">
              <p className="text-[13px] text-muted">{clock.phase === "eating" ? copy.eatingFor : copy.fastingFor}</p>
              <p className="mt-2 text-[40px] font-semibold tabular-nums leading-none">{formatHoursMinutes(clock.elapsedMs)}</p>
              <p className="mt-1 text-[15px] tabular-nums text-muted">{Math.floor((clock.elapsedMs / 1000) % 60)}s</p>
              <p className="mt-3 text-[14px] text-lime">{format(copy.leftFor, { time: formatHoursMinutes(clock.remainingMs) })}</p>
            </div>
          </div>
          <div className="mt-5">
            <FastingKey fasting={copy.fasting} eating={copy.eating} />
          </div>
          <p className="mt-3 text-center text-[15px] text-muted">
            {format(copy.fastChoice, { hours: fastSpanHours(current) })} · {format(copy.eatChoice, { hours: 24 - fastSpanHours(current) })}
          </p>
          <div className="mt-6 w-full">
            <FastTimeline
              startedAt={current.startedAt}
              fastShare={fastSpanHours(current) / 24}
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
          <button
            type="button"
            onClick={() => void endFast(current.id).then(refresh)}
            className="mt-8 flex h-14 w-full items-center justify-center rounded-[20px] bg-lime text-[17px] font-semibold text-graphite"
          >
            {copy.endFast}
          </button>
          <button
            type="button"
            onClick={() => void cancelFast(current.id).then(refresh)}
            className="mt-3 flex h-12 w-full items-center justify-center text-[15px] text-muted"
          >
            {teachCopy(locale).cancelFast}
          </button>
        </section>
      ) : (
        <section className="mt-6 flex flex-col items-center">
          <div className="relative h-64 w-64">
            <FastingDial progress={0} fastingShare={hours / 24} className="h-full w-full text-ink" />
            <div className="absolute inset-0 flex flex-col items-center justify-center px-12 text-center">
              <p className="text-[13px] text-muted">{format(copy.fastChoice, { hours })}</p>
              <p className="mt-2 text-[15px] text-muted">{format(copy.eatChoice, { hours: 24 - hours })}</p>
              <p className="mt-4 text-[28px] font-semibold leading-none">{copy.startFast}</p>
            </div>
          </div>
          <div className="mt-5">
            <FastingKey fasting={copy.fasting} eating={copy.eating} />
          </div>
          <p className="mt-6 self-start text-[13px] text-muted">{copy.fastLength}</p>
          <div className="mt-3 grid w-full gap-2">
            {FAST_SCHEDULES.map((schedule) => {
              const length = fastHours(schedule);
              return (
                <button
                  key={schedule}
                  type="button"
                  onClick={() => setHours(length)}
                  className={`flex h-14 items-center justify-between rounded-[14px] px-4 text-[16px] font-semibold ${choiceClass(hours === length)}`}
                >
                  <span>{format(copy.fastChoice, { hours: length })}</span>
                  <span className="text-[14px] font-medium">{format(copy.eatChoice, { hours: 24 - length })}</span>
                </button>
              );
            })}
          </div>
          <div className="mt-3 grid w-full grid-cols-[1fr_auto_1fr] gap-2">
            <button
              type="button"
              onClick={() => setHours((value) => clampFastHours(value - 1))}
              className="h-14 rounded-[14px] bg-surface text-[16px] font-semibold"
            >
              {copy.shorterFast}
            </button>
            <p className="flex h-14 items-center justify-center px-2 text-center text-[15px] font-semibold tabular-nums">
              {format(copy.fastChoice, { hours })}
            </p>
            <button
              type="button"
              onClick={() => setHours((value) => clampFastHours(Math.min(12, value + 1)))}
              className="h-14 rounded-[14px] bg-surface text-[16px] font-semibold"
            >
              {copy.longerFast}
            </button>
          </div>
          {presetForHours(hours) ? null : <p className="mt-2 self-start text-[13px] text-muted">{copy.customFast}</p>}
          <p className="mt-4 w-full text-[15px]">
            {format(copy.fromTo, {
              start: clockLabel(locale, now, now, copy.today, copy.yesterday),
              end: clockLabel(locale, now + hours * 60 * 60 * 1000, now, copy.today, copy.yesterday),
            })}
          </p>
          <button
            type="button"
            onClick={() => void startFastHours(hours).then(refresh)}
            className="mt-8 flex h-14 w-full items-center justify-center rounded-[20px] bg-lime text-[17px] font-semibold text-graphite"
          >
            {copy.startFast}
          </button>
        </section>
      )}
    </main>
  );
}
