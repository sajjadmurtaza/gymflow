"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/chrome";
import { format } from "@/i18n";
import { routineCopy } from "@/i18n/routine";
import { useCopy } from "@/i18n/client";
import { useWallClock } from "@/components/shell/useWallClock";
import { dayKey } from "@/services/day";
import { onSaved } from "@/services/saved";
import {
  ROUTINE_DAY_CAP,
  acceptStarter,
  dismissStarter,
  dueTasks,
  loadRoutineCompletions,
  loadRoutinePrefs,
  loadRoutineTasks,
  previewOrder,
  toggleRoutineCompletion,
  type RoutineTask,
} from "@/services/routine";

export function RoutineMark({ done, label, onToggle }: { done: boolean; label: string; onToggle: () => void }) {
  return (
    <button type="button" aria-pressed={done} aria-label={label} onClick={onToggle} className="flex h-11 w-11 shrink-0 items-center justify-center">
      <span className={`flex h-6 w-6 items-center justify-center rounded-full ${done ? "bg-lime text-graphite" : "ring-1 ring-line"}`}>
        {done ? <Icon name="check" className="h-3.5 w-3.5" /> : null}
      </span>
    </button>
  );
}

export function RoutineCard() {
  const { href, locale } = useCopy();
  const copy = routineCopy[locale];
  const now = useWallClock(true);
  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [starterSeen, setStarterSeen] = useState(true);
  const [tasks, setTasks] = useState<RoutineTask[]>([]);
  const [doneIds, setDoneIds] = useState<Set<string>>(new Set());
  const [picked, setPicked] = useState([true, true, true]);

  async function refresh() {
    const [prefs, stored, completions] = await Promise.all([
      loadRoutinePrefs(),
      loadRoutineTasks(),
      loadRoutineCompletions(dayKey(new Date())),
    ]);
    setEnabled(prefs.enabled);
    setStarterSeen(prefs.starterSeen);
    setTasks(stored);
    setDoneIds(new Set(completions.map((row) => row.taskId)));
  }

  useEffect(() => {
    let cancel = false;
    void Promise.all([loadRoutinePrefs(), loadRoutineTasks(), loadRoutineCompletions(dayKey(new Date()))]).then(([prefs, stored, completions]) => {
      if (cancel) return;
      setEnabled(prefs.enabled);
      setStarterSeen(prefs.starterSeen);
      setTasks(stored);
      setDoneIds(new Set(completions.map((row) => row.taskId)));
    });
    const onShow = () => {
      if (document.visibilityState !== "visible") return;
      void Promise.all([loadRoutinePrefs(), loadRoutineTasks(), loadRoutineCompletions(dayKey(new Date()))]).then(([prefs, stored, completions]) => {
        if (cancel) return;
        setEnabled(prefs.enabled);
        setStarterSeen(prefs.starterSeen);
        setTasks(stored);
        setDoneIds(new Set(completions.map((row) => row.taskId)));
      });
    };
    document.addEventListener("visibilitychange", onShow);
    window.addEventListener("focus", onShow);
    const stopSaved = onSaved(() => {
      void Promise.all([loadRoutinePrefs(), loadRoutineTasks(), loadRoutineCompletions(dayKey(new Date()))]).then(([prefs, stored, completions]) => {
        if (cancel) return;
        setEnabled(prefs.enabled);
        setStarterSeen(prefs.starterSeen);
        setTasks(stored);
        setDoneIds(new Set(completions.map((row) => row.taskId)));
      });
    });
    return () => {
      cancel = true;
      stopSaved();
      document.removeEventListener("visibilitychange", onShow);
      window.removeEventListener("focus", onShow);
    };
  }, []);

  if (!enabled) return null;

  const ideas = [copy.ideaMessages, copy.ideaFood, copy.ideaTomorrow];
  const today = dueTasks(tasks, new Date(now));
  const rows = previewOrder(
    today.map((task) => ({ task, done: doneIds.has(task.id) })),
    new Date(now),
  );
  const done = rows.filter((row) => row.done).length;
  const shown = rows.slice(0, 4);
  const date = dayKey(new Date(now));

  async function toggle(task: RoutineTask) {
    const next = await toggleRoutineCompletion(task.id, date);
    setDoneIds((current) => {
      const copySet = new Set(current);
      if (next) copySet.add(task.id);
      else copySet.delete(task.id);
      return copySet;
    });
  }

  return (
    <section className="mt-4 rounded-[20px] bg-surface p-5">
      <p className="text-[13px] font-medium uppercase tracking-[0.14em] text-muted">{copy.title}</p>
      {today.length === 0 && !starterSeen ? (
        <div className="mt-3">
          <p className="text-[15px] leading-snug text-muted">{copy.suggestLead}</p>
          <ul className="mt-3 space-y-1">
            {ideas.map((idea, index) => (
              <li key={idea}>
                <button
                  type="button"
                  aria-pressed={picked[index]}
                  onClick={() => setPicked((current) => current.map((on, item) => (item === index ? !on : on)))}
                  className="flex min-h-11 w-full items-center gap-2 text-start text-[16px]"
                >
                  <span className={`flex h-6 w-6 items-center justify-center rounded-full ${picked[index] ? "bg-lime text-graphite" : "ring-1 ring-line"}`}>
                    {picked[index] ? <Icon name="check" className="h-3.5 w-3.5" /> : null}
                  </span>
                  {idea}
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            disabled={!picked.some(Boolean)}
            onClick={() => void acceptStarter(ideas.filter((_, index) => picked[index])).then(() => refresh())}
            className="mt-4 flex h-14 w-full items-center justify-center rounded-[20px] bg-lime text-[17px] font-semibold text-graphite disabled:opacity-40"
          >
            {copy.startThese}
          </button>
          <button type="button" onClick={() => void dismissStarter().then(() => refresh())} className="mt-2 h-11 w-full text-[15px] font-semibold text-lime">
            {copy.chooseOwn}
          </button>
        </div>
      ) : today.length === 0 ? (
        <div className="mt-3">
          <p className="text-[16px] font-semibold">{copy.emptyTitle}</p>
          <p className="mt-1 text-[15px] text-muted">{copy.emptyBody}</p>
          <Link href={href("/routine")} className="mt-4 flex h-14 items-center justify-center rounded-[20px] bg-lime text-[17px] font-semibold text-graphite">
            {copy.add}
          </Link>
        </div>
      ) : (
        <div className="mt-2">
          <ul>
            {shown.map((row) => (
              <li key={row.task.id} className="flex items-center">
                <RoutineMark done={row.done} label={row.task.title} onToggle={() => void toggle(row.task)} />
                <span className={`min-w-0 flex-1 truncate text-[16px] ${row.done ? "text-muted" : ""}`}>{row.task.title}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[13px] text-muted">{format(copy.doneCount, { done, count: rows.length })}</p>
          {rows.length > shown.length ? <p className="mt-1 text-[13px] text-muted">{format(copy.more, { count: rows.length - shown.length })}</p> : null}
          <div className="mt-3 flex items-center justify-between">
            {rows.length >= ROUTINE_DAY_CAP ? (
              <Link href={href("/routine")} className="text-[14px] font-semibold text-lime">
                {copy.manage}
              </Link>
            ) : (
              <Link href={href("/routine")} className="text-[14px] font-semibold text-lime">
                {copy.add}
              </Link>
            )}
            <Link href={href("/routine")} className="text-[14px] font-semibold text-lime">
              {copy.viewAll}
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
