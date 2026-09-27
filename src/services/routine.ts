import { db } from "@/db";
import { dayKey } from "@/services/day";

export const ROUTINE_DAY_CAP = 5;

export type RepeatRule = "today" | "daily" | "weekdays" | "weekends" | "days";
export type TimeOfDay = "anytime" | "morning" | "afternoon" | "evening" | "clock";
export type TimeGroup = "morning" | "afternoon" | "evening" | "anytime";

export type RoutineTask = {
  id: string;
  title: string;
  repeat: RepeatRule;
  days: number[];
  timeOfDay: TimeOfDay;
  clock?: string;
  enabled: boolean;
  createdAt: number;
  day?: string;
};

export type RoutineCompletion = {
  id: string;
  taskId: string;
  date: string;
  completedAt: number;
};

export type RoutinePreferences = {
  id: "local";
  enabled: boolean;
  starterSeen: boolean;
};

export const DEFAULT_ROUTINE: RoutinePreferences = {
  id: "local",
  enabled: true,
  starterSeen: false,
};

export type RoutineDraft = {
  title: string;
  repeat: RepeatRule;
  days: number[];
  timeOfDay: TimeOfDay;
  clock?: string;
  day?: string;
};

export type RoutineSave = "saved" | "empty" | "full";

const TITLE_LIMIT = 80;

export function loadRoutinePrefs(): Promise<RoutinePreferences> {
  return db.routinePreferences.get("local").then((saved) => saved ?? DEFAULT_ROUTINE);
}

export async function saveRoutinePrefs(next: RoutinePreferences): Promise<RoutinePreferences> {
  const saved: RoutinePreferences = { ...next, id: "local" };
  await db.routinePreferences.put(saved);
  return saved;
}

export function loadRoutineTasks(): Promise<RoutineTask[]> {
  return db.routineTasks.orderBy("createdAt").toArray();
}

export function loadRoutineCompletions(date: string): Promise<RoutineCompletion[]> {
  return db.routineCompletions.where("date").equals(date).toArray();
}

export function taskDue(task: RoutineTask, date: Date): boolean {
  if (!task.enabled) return false;
  if (task.repeat === "today") return task.day === dayKey(date);
  if (task.repeat === "daily") return true;
  const weekday = date.getDay();
  if (task.repeat === "weekdays") return weekday >= 1 && weekday <= 5;
  if (task.repeat === "weekends") return weekday === 0 || weekday === 6;
  return task.days.includes(weekday);
}

export function dueTasks(tasks: RoutineTask[], date: Date): RoutineTask[] {
  return tasks.filter((task) => taskDue(task, date));
}

export function wouldExceedCap(tasks: RoutineTask[], next: RoutineTask, from = new Date()): boolean {
  const others = tasks.filter((task) => task.id !== next.id && task.enabled);
  for (let offset = 0; offset < 7; offset += 1) {
    const date = new Date(from);
    date.setHours(12, 0, 0, 0);
    date.setDate(from.getDate() + offset);
    const count = others.filter((task) => taskDue(task, date)).length;
    if (taskDue({ ...next, enabled: true }, date) && count >= ROUTINE_DAY_CAP) return true;
  }
  return false;
}

export function timeGroup(task: RoutineTask): TimeGroup {
  if (task.timeOfDay === "morning" || task.timeOfDay === "afternoon" || task.timeOfDay === "evening" || task.timeOfDay === "anytime") {
    return task.timeOfDay;
  }
  const hour = Number(task.clock?.slice(0, 2));
  if (!Number.isFinite(hour)) return "anytime";
  if (hour < 12) return "morning";
  if (hour < 17) return "afternoon";
  return "evening";
}

export function previewOrder(tasks: Array<{ task: RoutineTask; done: boolean }>, now: Date): Array<{ task: RoutineTask; done: boolean }> {
  const hour = now.getHours();
  const current: TimeGroup = hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening";
  const rank = (group: TimeGroup) => {
    if (group === current) return 0;
    if (group === "anytime") return 1;
    const order: TimeGroup[] = ["morning", "afternoon", "evening"];
    if (order.indexOf(group) > order.indexOf(current)) return 2;
    return 3;
  };
  return [...tasks].sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1;
    const gap = rank(timeGroup(a.task)) - rank(timeGroup(b.task));
    if (gap !== 0) return gap;
    return a.task.createdAt - b.task.createdAt;
  });
}

function draftTask(draft: RoutineDraft, id: string, createdAt: number, day: string): RoutineTask {
  return {
    id,
    title: draft.title.trim().slice(0, TITLE_LIMIT),
    repeat: draft.repeat,
    days: draft.repeat === "days" ? [...new Set(draft.days)] : [],
    timeOfDay: draft.timeOfDay,
    clock: draft.timeOfDay === "clock" ? draft.clock : undefined,
    enabled: true,
    createdAt,
    day: draft.repeat === "today" ? (draft.day ?? day) : undefined,
  };
}

export async function saveRoutineTask(draft: RoutineDraft, now = new Date()): Promise<RoutineSave> {
  const title = draft.title.trim();
  if (!title) return "empty";
  if (draft.repeat === "days" && draft.days.length === 0) return "empty";
  const tasks = await loadRoutineTasks();
  const next = draftTask(draft, crypto.randomUUID(), now.getTime(), dayKey(now));
  if (wouldExceedCap(tasks, next, now)) return "full";
  await db.routineTasks.add(next);
  await commitRoutineDay(now);
  return "saved";
}

export type RoutineDay = {
  date: string;
  due: number;
  done: number;
};

export type RoutineAggregate = {
  id: "local";
  due: number;
  done: number;
};

const EMPTY_ROUTINE_TOTAL: RoutineAggregate = { id: "local", due: 0, done: 0 };

export async function loadRoutineAggregate(): Promise<RoutineAggregate> {
  return (await db.routineAggregate.get("local")) ?? EMPTY_ROUTINE_TOTAL;
}

export async function loadRoutineDays(dates: string[]): Promise<RoutineDay[]> {
  const rows = await db.routineDays.bulkGet(dates);
  return rows.filter((row): row is RoutineDay => row !== undefined);
}

export async function commitRoutineDay(now = new Date()): Promise<RoutineAggregate> {
  const date = dayKey(now);
  const [tasks, completions, prefs] = await Promise.all([loadRoutineTasks(), loadRoutineCompletions(date), loadRoutinePrefs()]);
  const due = prefs.enabled ? dueTasks(tasks, now) : [];
  const done = due.filter((task) => completions.some((row) => row.taskId === task.id)).length;
  const next: RoutineDay = { date, due: due.length, done };
  return db.transaction("rw", db.routineDays, db.routineAggregate, async () => {
    const previous = await db.routineDays.get(date);
    const current = (await db.routineAggregate.get("local")) ?? EMPTY_ROUTINE_TOTAL;
    const saved: RoutineAggregate = {
      id: "local",
      due: Math.max(0, current.due - (previous?.due ?? 0) + next.due),
      done: Math.max(0, current.done - (previous?.done ?? 0) + next.done),
    };
    await db.routineDays.put(next);
    await db.routineAggregate.put(saved);
    return saved;
  });
}

export async function removeRoutineTask(id: string, now = new Date()): Promise<void> {
  await db.routineTasks.delete(id);
  await commitRoutineDay(now);
}

export async function toggleRoutineCompletion(taskId: string, date: string, now = Date.now()): Promise<boolean> {
  const id = `${taskId}:${date}`;
  const existing = await db.routineCompletions.get(id);
  if (existing) {
    await db.routineCompletions.delete(id);
    await commitRoutineDay(new Date(now));
    return false;
  }
  await db.routineCompletions.put({ id, taskId, date, completedAt: now });
  await commitRoutineDay(new Date(now));
  return true;
}

export async function acceptStarter(titles: string[], now = new Date()): Promise<RoutineSave> {
  const names = titles.map((title) => title.trim()).filter(Boolean).slice(0, ROUTINE_DAY_CAP);
  if (names.length === 0) return "empty";
  const tasks = await loadRoutineTasks();
  const drafts = names.map((title, index) =>
    draftTask({ title, repeat: "daily", days: [], timeOfDay: "anytime" }, crypto.randomUUID(), now.getTime() + index, dayKey(now)),
  );
  for (const task of drafts) {
    if (wouldExceedCap([...tasks, ...drafts.filter((item) => item.id !== task.id)], task, now)) return "full";
  }
  await db.routineTasks.bulkAdd(drafts);
  await saveRoutinePrefs({ ...(await loadRoutinePrefs()), starterSeen: true, enabled: true });
  await commitRoutineDay(now);
  return "saved";
}

export async function dismissStarter(): Promise<void> {
  const current = await loadRoutinePrefs();
  await saveRoutinePrefs({ ...current, starterSeen: true });
}
