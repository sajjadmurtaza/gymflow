"use client";

import { useEffect, useState } from "react";
import { PageHeader, choiceClass } from "@/components/ui/chrome";
import { RoutineMark } from "@/components/visuals/RoutineCard";
import { format } from "@/i18n";
import { routineCopy } from "@/i18n/routine";
import { progressCopy } from "@/i18n/progress";
import { useCopy } from "@/i18n/client";
import { dayKey } from "@/services/day";
import { share, weekDateKeys } from "@/services/companion";
import {
  ROUTINE_DAY_CAP,
  dueTasks,
  loadRoutineAggregate,
  loadRoutineCompletions,
  loadRoutineDays,
  loadRoutineTasks,
  removeRoutineTask,
  saveRoutineTask,
  timeGroup,
  toggleRoutineCompletion,
  type RepeatRule,
  type RoutineTask,
  type TimeGroup,
  type TimeOfDay,
} from "@/services/routine";

const REPEATS: RepeatRule[] = ["today", "daily", "weekdays", "weekends", "days"];
const TIMES: TimeOfDay[] = ["anytime", "morning", "afternoon", "evening", "clock"];
const GROUP_ORDER: TimeGroup[] = ["morning", "afternoon", "evening", "anytime"];
const WEEK = [1, 2, 3, 4, 5, 6, 0];

export default function RoutinePage() {
  const { locale, flow, guide } = useCopy();
  const copy = routineCopy[locale];
  const labels = progressCopy(locale);
  const [tasks, setTasks] = useState<RoutineTask[]>([]);
  const [doneIds, setDoneIds] = useState<Set<string>>(new Set());
  const [title, setTitle] = useState("");
  const [repeat, setRepeat] = useState<RepeatRule>("today");
  const [days, setDays] = useState<number[]>([]);
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>("anytime");
  const [clock, setClock] = useState("09:00");
  const [full, setFull] = useState(false);
  const [weekPercent, setWeekPercent] = useState<number | null>(null);
  const [totalPercent, setTotalPercent] = useState<number | null>(null);
  const names = flow.dayNames.split("|");
  const today = new Date();
  const date = dayKey(today);
  const due = dueTasks(tasks, today);
  const later = tasks.filter((task) => task.enabled && !due.some((item) => item.id === task.id));

  async function refresh() {
    const [stored, completions] = await Promise.all([loadRoutineTasks(), loadRoutineCompletions(date)]);
    setTasks(stored);
    setDoneIds(new Set(completions.map((row) => row.taskId)));
  }

  useEffect(() => {
    let cancel = false;
    void Promise.all([loadRoutineTasks(), loadRoutineCompletions(date), loadRoutineDays(weekDateKeys(new Date())), loadRoutineAggregate()]).then(
      ([stored, completions, days, aggregate]) => {
        if (cancel) return;
        setTasks(stored);
        setDoneIds(new Set(completions.map((row) => row.taskId)));
        setWeekPercent(share(days.reduce((sum, row) => sum + row.done, 0), days.reduce((sum, row) => sum + row.due, 0)));
        setTotalPercent(share(aggregate.done, aggregate.due));
      },
    );
    return () => {
      cancel = true;
    };
  }, [date]);

  const repeatLabel: Record<RepeatRule, string> = {
    today: copy.once,
    daily: copy.daily,
    weekdays: copy.weekdays,
    weekends: copy.weekends,
    days: copy.chooseDays,
  };
  const timeLabel: Record<TimeOfDay, string> = {
    anytime: copy.anytime,
    morning: copy.morning,
    afternoon: copy.afternoon,
    evening: copy.evening,
    clock: copy.clock,
  };
  const groupLabel: Record<TimeGroup, string> = {
    morning: copy.morning,
    afternoon: copy.afternoon,
    evening: copy.evening,
    anytime: copy.anytime,
  };

  async function add() {
    const result = await saveRoutineTask({ title, repeat, days, timeOfDay, clock, day: date });
    setFull(result === "full");
    if (result !== "saved") return;
    setTitle("");
    setFull(false);
    await refresh();
  }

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
    <main className="px-5 pb-10 pt-2">
      <PageHeader title={copy.title} subtitle={today.toLocaleDateString(locale, { weekday: "long", month: "short", day: "numeric" })} />
      {weekPercent != null || totalPercent != null ? (
        <p className="mt-4 text-[15px] text-muted">
          {weekPercent != null ? `${guide.thisWeek} ${weekPercent}%` : null}
          {weekPercent != null && totalPercent != null ? " · " : null}
          {totalPercent != null ? `${labels.allTime} ${totalPercent}%` : null}
        </p>
      ) : null}
      {GROUP_ORDER.map((group) => {
        const rows = due.filter((task) => timeGroup(task) === group);
        if (rows.length === 0) return null;
        return (
          <section key={group} className="mt-8">
            <h2 className="text-[13px] font-medium uppercase tracking-[0.14em] text-muted">{groupLabel[group]}</h2>
            <ul className="mt-2">
              {rows.map((task) => (
                <TaskRow
                  key={task.id}
                  task={task}
                  done={doneIds.has(task.id)}
                  removeLabel={copy.remove}
                  onToggle={() => void toggle(task)}
                  onRemove={() => void removeRoutineTask(task.id).then(() => refresh())}
                />
              ))}
            </ul>
          </section>
        );
      })}
      {due.length > 0 ? <p className="mt-4 text-[13px] text-muted">{format(copy.doneCount, { done: due.filter((task) => doneIds.has(task.id)).length, count: due.length })}</p> : null}
      {later.length > 0 ? (
        <section className="mt-8">
          <h2 className="text-[13px] font-medium uppercase tracking-[0.14em] text-muted">{copy.saved}</h2>
          <ul className="mt-2">
            {later.map((task) => (
              <li key={task.id} className="flex items-center justify-between gap-3 py-2">
                <span className="text-[16px]">{task.title}</span>
                <button type="button" onClick={() => void removeRoutineTask(task.id).then(() => refresh())} className="h-11 shrink-0 text-[14px] font-semibold text-muted">
                  {copy.remove}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="mt-8">
        {due.length >= ROUTINE_DAY_CAP ? (
          <div className="rounded-[20px] bg-surface p-5">
            <h2 className="text-[22px] font-semibold">{copy.fullTitle}</h2>
            <p className="mt-2 text-[15px] text-muted">{copy.fullBody}</p>
            <button type="button" onClick={() => setRepeat("days")} className="mt-4 h-11 text-[15px] font-semibold text-lime">
              {copy.chooseDays}
            </button>
          </div>
        ) : null}
        <label className="mt-6 block text-[13px] text-muted">
          {copy.what}
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={80}
            className="mt-2 h-14 w-full rounded-[14px] bg-surface px-4 text-[16px] text-ink outline-none"
          />
        </label>
        <p className="mt-6 text-[13px] text-muted">{copy.when}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {REPEATS.map((option) => (
            <button key={option} type="button" onClick={() => setRepeat(option)} className={`h-11 rounded-full px-4 text-[14px] font-semibold ${choiceClass(repeat === option)}`}>
              {repeatLabel[option]}
            </button>
          ))}
        </div>
        {repeat === "days" ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {WEEK.map((day, index) => (
              <button
                key={day}
                type="button"
                onClick={() => setDays((current) => (current.includes(day) ? current.filter((item) => item !== day) : [...current, day]))}
                className={`h-11 min-w-11 rounded-full px-3 text-[14px] font-semibold ${choiceClass(days.includes(day))}`}
              >
                {names[index]}
              </button>
            ))}
          </div>
        ) : null}
        <p className="mt-6 text-[13px] text-muted">{copy.time}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {TIMES.map((option) => (
            <button key={option} type="button" onClick={() => setTimeOfDay(option)} className={`h-11 rounded-full px-4 text-[14px] font-semibold ${choiceClass(timeOfDay === option)}`}>
              {timeLabel[option]}
            </button>
          ))}
        </div>
        {timeOfDay === "clock" ? (
          <input type="time" value={clock} onChange={(event) => setClock(event.target.value)} className="mt-3 h-12 rounded-[14px] bg-surface px-4 text-[16px] text-ink" />
        ) : null}
        {full ? <p className="mt-4 text-[15px] text-muted">{copy.fullBody}</p> : null}
        <button type="button" onClick={() => void add()} className="mt-6 flex h-14 w-full items-center justify-center rounded-[20px] bg-lime text-[17px] font-semibold text-graphite">
          {copy.save}
        </button>
      </section>
    </main>
  );
}

function TaskRow({
  task,
  done,
  removeLabel,
  onToggle,
  onRemove,
}: {
  task: RoutineTask;
  done: boolean;
  removeLabel: string;
  onToggle: () => void;
  onRemove: () => void;
}) {
  return (
    <li className="flex items-center gap-1">
      <RoutineMark done={done} label={task.title} onToggle={onToggle} />
      <span className={`min-w-0 flex-1 truncate text-[16px] ${done ? "text-muted" : ""}`}>{task.title}</span>
      <button type="button" onClick={onRemove} className="h-11 shrink-0 px-2 text-[14px] font-semibold text-muted">
        {removeLabel}
      </button>
    </li>
  );
}
