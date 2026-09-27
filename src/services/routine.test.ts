import "fake-indexeddb/auto";
import { describe, expect, it } from "vitest";
import { db } from "@/db";
import { dayKey } from "@/services/day";
import {
  acceptStarter,
  commitRoutineDay,
  dismissStarter,
  dueTasks,
  loadRoutineCompletions,
  loadRoutinePrefs,
  loadRoutineTasks,
  previewOrder,
  loadRoutineAggregate,
  loadRoutineDays,
  removeRoutineTask,
  saveRoutinePrefs,
  saveRoutineTask,
  timeGroup,
  toggleRoutineCompletion,
  wouldExceedCap,
  type RoutineTask,
} from "@/services/routine";

const sunday = new Date(2026, 8, 27, 18, 30, 0);
const monday = new Date(2026, 8, 28, 9, 0, 0);

function task(partial: Partial<RoutineTask> & Pick<RoutineTask, "id" | "repeat">): RoutineTask {
  return {
    title: partial.id,
    days: [],
    timeOfDay: "anytime",
    enabled: true,
    createdAt: 1,
    ...partial,
  };
}

describe("routine schedule", () => {
  it("keeps a recurring task open again the next day", async () => {
    await db.delete();
    await db.open();
    expect(await loadRoutineAggregate()).toEqual({ id: "local", due: 0, done: 0 });
    expect(await saveRoutineTask({ title: "  Prepare food  ", repeat: "daily", days: [], timeOfDay: "evening" }, sunday)).toBe("saved");
    expect(await saveRoutineTask({ title: "Named day", repeat: "today", days: [], timeOfDay: "anytime", day: dayKey(sunday) }, sunday)).toBe("saved");
    expect(await loadRoutineAggregate()).toMatchObject({ due: 2, done: 0 });
    const saved = (await loadRoutineTasks()).find((item) => item.title === "Prepare food");
    const today = dayKey(sunday);
    expect(await toggleRoutineCompletion(saved!.id, today, sunday.getTime())).toBe(true);
    expect(await loadRoutineCompletions(today)).toHaveLength(1);
    expect(await loadRoutineAggregate()).toMatchObject({ due: 2, done: 1 });
    expect(await loadRoutineCompletions(dayKey(monday))).toHaveLength(0);
    expect(await toggleRoutineCompletion(saved!.id, today, sunday.getTime())).toBe(false);
    expect(await loadRoutineCompletions(today)).toHaveLength(0);
    expect(await loadRoutineAggregate()).toMatchObject({ due: 2, done: 0 });
    await removeRoutineTask(saved!.id, sunday);
    expect(await loadRoutineAggregate()).toMatchObject({ due: 1, done: 0 });
  });

  it("counts only the tasks due that day, and stops at five", async () => {
    await db.delete();
    await db.open();
    expect(await saveRoutineTask({ title: "Nine", repeat: "days", days: [0, 0], timeOfDay: "clock", clock: "09:00" }, sunday)).toBe("saved");
    expect(await saveRoutineTask({ title: "No days", repeat: "days", days: [], timeOfDay: "anytime" }, sunday)).toBe("empty");
    await removeRoutineTask((await loadRoutineTasks())[0]!.id);
    const stored = [
      task({ id: "daily-1", repeat: "daily" }),
      task({ id: "daily-2", repeat: "daily" }),
      task({ id: "daily-3", repeat: "daily" }),
      task({ id: "daily-4", repeat: "daily" }),
      task({ id: "sun", repeat: "today", day: dayKey(sunday) }),
      task({ id: "sat", repeat: "weekends" }),
      task({ id: "mon", repeat: "days", days: [1] }),
      task({ id: "week", repeat: "weekdays" }),
      task({ id: "off", repeat: "daily", enabled: false }),
    ];
    expect(dueTasks(stored, sunday).map((item) => item.id)).toEqual(["daily-1", "daily-2", "daily-3", "daily-4", "sun", "sat"]);
    expect(dueTasks(stored, monday).map((item) => item.id)).toEqual(["daily-1", "daily-2", "daily-3", "daily-4", "mon", "week"]);
    expect(await saveRoutineTask({ title: "Bare today", repeat: "today", days: [], timeOfDay: "anytime" }, sunday)).toBe("saved");
    expect((await loadRoutineTasks()).find((item) => item.title === "Bare today")?.day).toBe(dayKey(sunday));
    await removeRoutineTask((await loadRoutineTasks()).find((item) => item.title === "Bare today")!.id);

    for (let index = 0; index < 5; index += 1) {
      expect(await saveRoutineTask({ title: `Day ${index}`, repeat: "daily", days: [], timeOfDay: "anytime" }, sunday)).toBe("saved");
    }
    expect(await acceptStarter(["One more"], sunday)).toBe("full");
    expect(await saveRoutineTask({ title: "Sixth", repeat: "daily", days: [], timeOfDay: "anytime" }, sunday)).toBe("full");
    expect(await saveRoutineTask({ title: "   ", repeat: "today", days: [], timeOfDay: "anytime" }, sunday)).toBe("empty");
    expect(await saveRoutineTask({ title: "Monday only", repeat: "days", days: [1], timeOfDay: "morning" }, sunday)).toBe("full");

    const weekend = task({ id: "new-weekend", repeat: "weekends" });
    expect(wouldExceedCap(stored.filter((item) => item.repeat === "daily"), weekend, sunday)).toBe(false);
    await removeRoutineTask((await loadRoutineTasks())[0]!.id);
    expect(await saveRoutineTask({ title: "Sixth", repeat: "daily", days: [], timeOfDay: "anytime" }, sunday)).toBe("saved");
  });

  it("starts only the suggestions the person keeps", async () => {
    await db.delete();
    await db.open();
    expect(await acceptStarter(["Check important messages", "Prepare food", ""], sunday)).toBe("saved");
    expect((await loadRoutineTasks()).map((item) => item.title)).toEqual(["Check important messages", "Prepare food"]);
    expect(await acceptStarter([], sunday)).toBe("empty");
  });

  it("puts the current part of the day ahead of finished items", () => {
    const rows = [
      { task: task({ id: "m", repeat: "daily", timeOfDay: "morning", createdAt: 1 }), done: false },
      { task: task({ id: "e", repeat: "daily", timeOfDay: "evening", createdAt: 2 }), done: true },
      { task: task({ id: "a", repeat: "daily", timeOfDay: "anytime", createdAt: 3 }), done: false },
      { task: task({ id: "n", repeat: "daily", timeOfDay: "evening", createdAt: 4 }), done: false },
    ];
    expect(previewOrder(rows, sunday).map((row) => row.task.id)).toEqual(["n", "a", "m", "e"]);
    const sameSlot = previewOrder(
      [
        { task: task({ id: "late", repeat: "daily", timeOfDay: "evening", createdAt: 8 }), done: false },
        { task: task({ id: "early", repeat: "daily", timeOfDay: "evening", createdAt: 2 }), done: false },
      ],
      sunday,
    );
    expect(sameSlot.map((row) => row.task.id)).toEqual(["early", "late"]);
    const morning = new Date(2026, 8, 27, 9, 0, 0);
    const afternoon = new Date(2026, 8, 27, 15, 0, 0);
    expect(previewOrder([{ task: task({ id: "pm", repeat: "daily", timeOfDay: "evening" }), done: false }], morning)[0]?.task.id).toBe("pm");
    expect(previewOrder(
      [
        { task: task({ id: "later", repeat: "daily", timeOfDay: "evening", createdAt: 2 }), done: false },
        { task: task({ id: "now", repeat: "daily", timeOfDay: "morning", createdAt: 1 }), done: false },
      ],
      morning,
    ).map((row) => row.task.id)).toEqual(["now", "later"]);
    expect(previewOrder([{ task: task({ id: "am", repeat: "daily", timeOfDay: "morning" }), done: false }], afternoon)[0]?.task.id).toBe("am");
    const clock = task({ id: "clock", repeat: "daily", timeOfDay: "clock" });
    expect(timeGroup({ ...clock, clock: "08:30" })).toBe("morning");
    expect(timeGroup({ ...clock, clock: "14:00" })).toBe("afternoon");
    expect(timeGroup({ ...clock, clock: "20:00" })).toBe("evening");
    expect(timeGroup({ ...clock, clock: undefined })).toBe("anytime");
  });

  it("drops today's routine count when the section is off and keeps earlier days", async () => {
    await db.delete();
    await db.open();
    const date = dayKey(sunday);
    await db.routineDays.put({ date, due: 4, done: 4 });
    await db.routineAggregate.put({ id: "local", due: 1, done: 1 });
    await saveRoutinePrefs({ id: "local", enabled: false, starterSeen: true });
    const saved = await commitRoutineDay(sunday);
    expect(saved).toEqual({ id: "local", due: 0, done: 0 });
    expect(await loadRoutineDays([date, "missing"])).toEqual([{ date, due: 0, done: 0 }]);
    await dismissStarter();
    expect((await loadRoutinePrefs()).starterSeen).toBe(true);
  });
});
