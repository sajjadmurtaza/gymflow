"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { applyFeel } from "@/components/shell/AppShell";
import { ExerciseScene } from "@/components/visuals/ExerciseScene";
import { AdviceCards } from "@/components/visuals/AdviceCards";
import { TodayLifestyle } from "@/components/visuals/TodayLifestyle";
import { getExercise } from "@/data/exercises/catalog";
import { sessionMinutes } from "@/engines/generator";
import type { ActiveWorkoutRecord } from "@/services/storage";
import { exerciseName, format, muscleName } from "@/i18n";
import { useCopy } from "@/i18n/client";
import { goalLabel } from "@/i18n/guide";
import type { EquipmentId, Goal, Program, UserProfile, WorkoutDay, WorkoutSession } from "@/types";
import { daysAgo, summarizeSessions } from "@/services/stats";
import {
  completedToday,
  plannedWeek,
  recommendToday,
  seenExercises,
} from "@/services/recommendations";
import { activeFromDay, programFits, recoveryExercises, workoutPathForDay } from "@/services/session-plan";
import {
  loadActive,
  loadDismissedAdvice,
  loadGym,
  loadHistory,
  loadProfile,
  loadProgram,
  mondayIndex,
  rebuildProgram,
  saveActive,
  saveProfile,
} from "@/services/storage";

export default function HomePage() {
  const router = useRouter();
  const { copy, guide, flow, href, locale } = useCopy();
  const [profile, setProfile] = useState<UserProfile | null | undefined>(undefined);
  const [program, setProgram] = useState<Program | null>(null);
  const [history, setHistory] = useState<WorkoutSession[]>([]);
  const [active, setActive] = useState<ActiveWorkoutRecord | null>(null);
  const [equipment, setEquipment] = useState<EquipmentId[]>([]);
  const [name, setName] = useState("");
  const [days, setDays] = useState(3);
  const [feel, setFeel] = useState<"woman" | "man" | null>(null);
  const [goal, setGoal] = useState<Goal | null>(null);
  const [dismissed, setDismissed] = useState<string[]>([]);

  useEffect(() => {
    let live = true;
    Promise.all([loadProfile(), loadProgram(), loadHistory(), loadActive(), loadGym(), loadDismissedAdvice()]).then(
      async ([nextProfile, nextProgram, nextHistory, nextActive, gym, dismissedIds]) => {
        if (!live) return;
        let program = nextProgram;
        if (nextProfile && gym && (!program || !programFits(program, gym.availableEquipment, nextProfile.goal))) {
          program = await rebuildProgram(nextProfile, gym.availableEquipment);
        }
        if (!live) return;
        setProfile(nextProfile ?? null);
        setProgram(program ?? null);
        setHistory(nextHistory);
        setActive(nextActive ?? null);
        setEquipment(gym?.availableEquipment ?? []);
        setDismissed(dismissedIds);
      },
    );
    return () => {
      live = false;
    };
  }, []);

  if (profile === undefined) return <main className="px-5 pt-16 text-muted">{copy.homeToday}</main>;

  if (!profile) {
    return (
      <main className="px-5 pb-10 pt-16">
        <p className="text-[13px] tracking-[0.14em] text-muted">{copy.homeGreeting}</p>
        <h1 className="mt-2 text-[32px] font-semibold leading-tight">{guide.onboardTitle}</h1>
        <p className="mt-4 text-[15px] text-muted">{guide.onboardBody}</p>
        <label className="mt-8 block text-[13px] text-muted">
          {flow.yourName}
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="mt-2 h-14 w-full rounded-[14px] bg-surface px-4 text-[17px] text-ink outline-none"
          />
        </label>
        <p className="mt-6 text-[13px] text-muted">{flow.yourGoal}</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {(["fat_loss", "muscle_gain", "strength", "endurance", "general_fitness"] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setGoal(option)}
              className={`h-12 rounded-[14px] px-3 text-[15px] font-semibold ${
                goal === option ? "bg-lime text-graphite" : "bg-surface text-ink"
              } ${option === "general_fitness" ? "col-span-2" : ""}`}
            >
              {goalLabel(guide, option)}
            </button>
          ))}
        </div>
        <p className="mt-6 text-[13px] text-muted">{flow.feelAsk}</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              setFeel("woman");
              applyFeel("woman");
            }}
            className={`h-14 rounded-[14px] text-[17px] font-semibold ${feel === "woman" ? "bg-lime text-graphite" : "bg-surface text-ink"}`}
          >
            {flow.feelGirl}
          </button>
          <button
            type="button"
            onClick={() => {
              setFeel("man");
              applyFeel("man");
            }}
            className={`h-14 rounded-[14px] text-[17px] font-semibold ${feel === "man" ? "bg-lime text-graphite" : "bg-surface text-ink"}`}
          >
            {flow.feelMan}
          </button>
        </div>
        <p className="mt-6 text-[13px] text-muted">{flow.trainingDays}</p>
        <div className="mt-3 grid grid-cols-4 gap-2">
          {[2, 3, 4, 5].map((count) => (
            <button
              key={count}
              type="button"
              onClick={() => setDays(count)}
              className={`h-14 rounded-[14px] text-[17px] font-semibold ${
                days === count ? "bg-lime text-graphite" : "bg-surface text-ink"
              }`}
            >
              {count}
            </button>
          ))}
        </div>
        <button
          type="button"
          disabled={!name.trim() || !feel || !goal}
          className="mt-8 h-14 w-full rounded-[20px] bg-lime text-[17px] font-semibold text-graphite disabled:opacity-40"
          onClick={() => {
            const now = new Date();
            const next: UserProfile = {
              id: "local-user",
              name: name.trim(),
              goal: goal ?? "muscle_gain",
              experience: "beginner",
              daysPerWeek: days,
              sessionDurationMinutes: 45,
              trainingPreference: "machines",
              bodyFocus: "balanced",
              excludedExercises: [],
              limitations: [],
              feel: feel ?? "man",
              createdAt: now,
              updatedAt: now,
            };
            void saveProfile(next).then(() => router.push(href("/gym")));
          }}
        >
          {flow.continue}
        </button>
      </main>
    );
  }

  const today = program?.days.find((day) => day.dayOfWeek === mondayIndex()) ?? null;
  const upcoming = nextPlannedDay(program, mondayIndex());
  const recovery = recoveryExercises(equipment);
  const stats = summarizeSessions(history);
  const planned = today ? workingSets(today) : 0;
  const equipmentCount = equipment.length;
  const firstExercise = today?.exercises[0];
  const advice = recommendToday({
    muscles: today
      ? today.exercises.flatMap((slot) => getExercise(slot.exerciseId)?.primaryMuscles ?? [])
      : [],
    exerciseIds: today?.exercises.map((slot) => slot.exerciseId) ?? [],
    experience: profile.experience,
    knownExerciseIds: seenExercises(history),
    completedToday: completedToday(history),
    workoutInProgress: Boolean(active),
    hasWorkoutToday: Boolean(today),
    weekDone: stats.thisWeek,
    weekPlanned: profile.daysPerWeek,
    dismissed,
    sets: firstExercise?.sets ?? 4,
    reps: firstExercise ? `${firstExercise.repRange.min}–${firstExercise.repRange.max}` : "8–12",
  });
  const detail = firstExercise
    ? exerciseName(locale, firstExercise.exerciseId)
    : upcoming
      ? headline(upcoming.name, guide.upperBody, guide.lowerBody)
      : "";

  async function startPlanned() {
    if (!today || !program) return;
    const record = activeFromDay(today, "main-gym", program.id);
    await saveActive(record);
    router.push(href("/workout"));
  }

  function openRecommended() {
    if (today) {
      void startPlanned();
      return;
    }
    if (recovery.length > 0) {
      router.push(href("/workout/recovery"));
      return;
    }
    if (upcoming?.dayOfWeek !== undefined) router.push(href(workoutPathForDay(upcoming.dayOfWeek)));
  }

  return (
    <main className="px-5 pb-8 pt-12">
      <p className="text-[15px] text-muted">{copy.homeGreeting}</p>
      <h1 className="mt-1 text-[32px] font-semibold leading-tight">{profile.name || copy.homeToday}</h1>
      <div className="mt-4 grid grid-cols-2 gap-2">
        {(["woman", "man"] as const).map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => {
              const next = { ...profile, feel: option, updatedAt: new Date() };
              void saveProfile(next).then((saved) => {
                applyFeel(saved.feel);
                setProfile(saved);
              });
            }}
            className={`h-12 rounded-[14px] text-[16px] font-semibold ${
              profile.feel === option ? "bg-lime text-graphite" : "bg-surface text-ink"
            }`}
          >
            {option === "woman" ? flow.feelGirl : flow.feelMan}
          </button>
        ))}
      </div>

      {active && (
        <button
          type="button"
          onClick={() => router.push(href("/workout"))}
          className="mt-6 flex h-14 w-full items-center justify-center rounded-[20px] bg-lime text-[17px] font-semibold text-graphite"
        >
          {flow.resume}
        </button>
      )}

      <p className="mt-8 text-[13px] font-medium tracking-[0.14em] text-muted">{flow.forYouToday}</p>
      {today && equipmentCount > 0 ? (
        <section className="mt-3 rounded-[20px] bg-surface p-5">
          <p className="text-[13px] text-lime">{guide.recommended}</p>
          <h2 className="mt-1 text-[24px] font-semibold">{headline(today.name, guide.upperBody, guide.lowerBody)}</h2>
          <p className="mt-2 text-[15px] text-muscle">{muscleLine(today, locale)}</p>
          <p className="mt-4 text-[15px] text-muted">
            {today.exercises.length} · {format(guide.workingSets, { count: planned })} ·{" "}
            {format(guide.aboutMinutes, { count: sessionMinutes(today.exercises) })}
          </p>
          <p className="mt-3 text-[14px] text-muted">{format(guide.whyInPlan, { focus: muscleLine(today, locale) })}</p>
          {!active && (
            <button
              type="button"
              onClick={() => void openRecommended()}
              className="mt-5 flex h-14 w-full items-center justify-center rounded-[20px] bg-lime text-[17px] font-semibold text-graphite"
            >
              {flow.openSession}
            </button>
          )}
        </section>
      ) : equipmentCount === 0 ? (
        <section className="mt-3 rounded-[20px] bg-surface p-5">
          <h2 className="text-[24px] font-semibold">{guide.emptyGym}</h2>
          <p className="mt-2 text-[15px] text-muted">{guide.openGym}</p>
          <Link
            href={href("/gym")}
            className="mt-5 flex h-14 items-center justify-center rounded-[20px] bg-lime text-[17px] font-semibold text-graphite"
          >
            {guide.openGym}
          </Link>
        </section>
      ) : (
        <section className="mt-3 rounded-[20px] bg-surface p-5">
          <p className="text-[13px] text-lime">{guide.recommended}</p>
          <h2 className="mt-1 text-[24px] font-semibold">
            {recovery.length > 0 ? flow.easyCardio : headline(upcoming?.name ?? "", guide.upperBody, guide.lowerBody)}
          </h2>
          <p className="mt-2 text-[15px] text-muted">
            {recovery.length > 0
              ? recovery.map((exercise) => exerciseName(locale, exercise.id)).join(" · ")
              : upcoming
                ? muscleLine(upcoming, locale)
                : ""}
          </p>
          <button
            type="button"
            onClick={openRecommended}
            className="mt-5 flex h-14 w-full items-center justify-center rounded-[20px] bg-lime text-[17px] font-semibold text-graphite"
          >
            {flow.openSession}
          </button>
        </section>
      )}

      <AdviceCards items={advice} nextName={detail} marks={plannedWeek(program?.days ?? [], history)} onChange={setDismissed} />

      {today && (
        <>
          <p className="mt-8 text-[13px] font-medium tracking-[0.14em] text-muted">{guide.exercisesToday}</p>
          <ul className="mt-3 space-y-2">
            {today.exercises.map((slot) => {
              const exercise = getExercise(slot.exerciseId);
              const muscle = exercise?.primaryMuscles[0];
              return (
                <li key={slot.exerciseId} className="flex items-center gap-3 rounded-[14px] bg-surface p-3">
                  <ExerciseScene id={slot.exerciseId} className="h-16 w-24 shrink-0" />
                  <div>
                    <p className="text-[16px] font-semibold">{exerciseName(locale, slot.exerciseId)}</p>
                    <p className="text-[13px] text-muted">
                      {format(flow.setsLine, { sets: slot.sets, range: `${slot.repRange.min}–${slot.repRange.max}` })}
                      {muscle ? ` · ${muscleName(locale, muscle)}` : ""}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}

      {profile && <TodayLifestyle />}

      <p className="mt-8 text-[13px] font-medium tracking-[0.14em] text-muted">{guide.yourActivity}</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Stat value={String(stats.total)} label={guide.totalWorkouts} />
        <Stat value={`${stats.thisWeek} / ${profile.daysPerWeek}`} label={guide.thisWeek} />
        <Stat value={String(stats.thisMonth)} label={guide.thisMonth} />
        <Stat value={String(stats.weeksActive)} label={guide.weeksActive} />
      </div>

      {stats.last?.completedAt && (
        <section className="mt-3 rounded-[20px] bg-surface p-5">
          <p className="text-[13px] text-muted">{guide.lastWorkout}</p>
          <p className="mt-1 text-[17px] font-semibold">
            {daysAgo(stats.last.completedAt) === 1 ? guide.dayAgo : format(guide.daysAgo, { count: daysAgo(stats.last.completedAt) })}
          </p>
          <p className="mt-1 text-[14px] text-muted">
            {format(guide.minutes, {
              count: Math.max(1, Math.round((new Date(stats.last.completedAt).getTime() - new Date(stats.last.startedAt).getTime()) / 60000)),
            })}
          </p>
        </section>
      )}

    </main>
  );
}

function nextPlannedDay(program: Program | null, todayIndex: number): WorkoutDay | null {
  const days = [...(program?.days ?? [])].sort((a, b) => (a.dayOfWeek ?? 0) - (b.dayOfWeek ?? 0));
  return days.find((day) => (day.dayOfWeek ?? 0) > todayIndex) ?? days[0] ?? null;
}

function workingSets(day: WorkoutDay): number {
  return day.exercises.reduce((sum, slot) => sum + slot.sets, 0);
}

function muscleLine(day: WorkoutDay, locale: Parameters<typeof muscleName>[0]): string {
  const trained = day.exercises.flatMap((slot) => getExercise(slot.exerciseId)?.primaryMuscles ?? []);
  const ids = trained.length > 0 ? trained : day.targetMuscles;
  return [...new Set(ids)].slice(0, 4).map((id) => muscleName(locale, id)).join(" · ");
}

function headline(name: string, upper: string, lower: string): string {
  if (/lower|leg/i.test(name)) return lower;
  return upper;
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-[16px] bg-surface p-4">
      <p className="text-[28px] font-semibold tabular-nums">{value}</p>
      <p className="mt-1 text-[13px] text-muted">{label}</p>
    </div>
  );
}
