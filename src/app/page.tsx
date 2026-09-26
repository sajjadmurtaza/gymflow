"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ExerciseScene } from "@/components/visuals/ExerciseScene";
import { getExercise } from "@/data/exercises/catalog";
import type { ActiveWorkoutRecord } from "@/db";
import { exerciseName, format, muscleName } from "@/i18n";
import { useCopy } from "@/i18n/client";
import type { Program, UserProfile, WorkoutDay, WorkoutSession } from "@/types";
import { daysAgo, summarizeSessions } from "@/services/stats";
import { activeFromDay } from "@/services/session-plan";
import {
  loadActive,
  loadGym,
  loadHistory,
  loadProfile,
  loadProgram,
  mondayIndex,
  saveActive,
  saveProfile,
} from "@/services/storage";

const QUICK = ["chest", "back", "legs", "shoulders", "arms", "full"] as const;

export default function HomePage() {
  const router = useRouter();
  const { copy, guide, flow, href, locale } = useCopy();
  const [profile, setProfile] = useState<UserProfile | null | undefined>(undefined);
  const [program, setProgram] = useState<Program | null>(null);
  const [history, setHistory] = useState<WorkoutSession[]>([]);
  const [active, setActive] = useState<ActiveWorkoutRecord | null>(null);
  const [equipmentCount, setEquipmentCount] = useState(0);
  const [name, setName] = useState("");
  const [days, setDays] = useState(3);

  useEffect(() => {
    let live = true;
    Promise.all([loadProfile(), loadProgram(), loadHistory(), loadActive(), loadGym()]).then(
      ([nextProfile, nextProgram, nextHistory, nextActive, gym]) => {
        if (!live) return;
        setProfile(nextProfile ?? null);
        setProgram(nextProgram ?? null);
        setHistory(nextHistory);
        setActive(nextActive ?? null);
        setEquipmentCount(gym?.availableEquipment.length ?? 0);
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
        <p className="mt-2 inline-flex rounded-full bg-lime px-4 py-2 text-[15px] font-semibold text-graphite">
          {guide.goalMuscle}
        </p>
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
          className="mt-8 h-14 w-full rounded-[20px] bg-lime text-[17px] font-semibold text-graphite"
          onClick={() => {
            const now = new Date();
            const next: UserProfile = {
              id: "local-user",
              name: name.trim(),
              goal: "muscle_gain",
              experience: "beginner",
              daysPerWeek: days,
              sessionDurationMinutes: 45,
              trainingPreference: "machines",
              bodyFocus: "balanced",
              excludedExercises: [],
              limitations: [],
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
  const stats = summarizeSessions(history);
  const planned = today ? workingSets(today) : 0;

  async function startPlanned() {
    if (!today || !program) return;
    const record = activeFromDay(today, "main-gym", program.id);
    record.draftWeightKg = record.draftWeightKg;
    await saveActive(record);
    router.push(href("/workout"));
  }

  return (
    <main className="px-5 pb-8 pt-12">
      <p className="text-[15px] text-muted">{copy.homeGreeting}</p>
      <h1 className="mt-1 text-[32px] font-semibold leading-tight">{profile.name || copy.homeToday}</h1>

      {active && (
        <button
          type="button"
          onClick={() => router.push(href("/workout"))}
          className="mt-6 flex h-14 w-full items-center justify-center rounded-[20px] bg-lime text-[17px] font-semibold text-graphite"
        >
          {flow.resume}
        </button>
      )}

      <p className="mt-8 text-[13px] font-medium tracking-[0.14em] text-muted">{guide.todaysWorkout}</p>
      {today && equipmentCount > 0 ? (
        <section className="mt-3 rounded-[20px] bg-surface p-5">
          <h2 className="text-[24px] font-semibold">{headline(today.name, guide.upperBody, guide.lowerBody)}</h2>
          <p className="mt-2 text-[15px] text-muscle">{muscleLine(today, locale)}</p>
          <p className="mt-1 text-[13px] text-muted">{format(guide.programName, { name: today.name })}</p>
          <p className="mt-4 text-[15px] text-muted">
            {today.exercises.length} · {format(guide.workingSets, { count: planned })} ·{" "}
            {format(guide.aboutMinutes, { count: today.estimatedDurationMinutes })}
          </p>
          <p className="mt-3 text-[14px] text-muted">{format(guide.whyInPlan, { focus: muscleLine(today, locale) })}</p>
          {!active && (
            <button
              type="button"
              onClick={() => void startPlanned()}
              className="mt-5 flex h-14 w-full items-center justify-center rounded-[20px] bg-lime text-[17px] font-semibold text-graphite"
            >
              {copy.homeStart}
            </button>
          )}
        </section>
      ) : (
        <section className="mt-3 rounded-[20px] bg-surface p-5">
          <h2 className="text-[24px] font-semibold">{equipmentCount === 0 ? guide.emptyGym : flow.recoveryDay}</h2>
          <p className="mt-2 text-[15px] text-muted">{equipmentCount === 0 ? guide.openGym : flow.recoveryHint}</p>
          <Link
            href={href("/gym")}
            className="mt-5 flex h-14 items-center justify-center rounded-[20px] bg-lime text-[17px] font-semibold text-graphite"
          >
            {guide.openGym}
          </Link>
        </section>
      )}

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
          <p className="mt-1 text-[17px] font-semibold">{format(guide.daysAgo, { count: daysAgo(stats.last.completedAt) })}</p>
          <p className="mt-1 text-[14px] text-muted">
            {format(guide.minutes, {
              count: Math.max(1, Math.round((new Date(stats.last.completedAt).getTime() - new Date(stats.last.startedAt).getTime()) / 60000)),
            })}
          </p>
        </section>
      )}

      <p className="mt-8 text-[13px] font-medium tracking-[0.14em] text-muted">{guide.quickTitle}</p>
      <p className="mt-2 text-[14px] text-muted">{guide.quickLead}</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {QUICK.map((id) => (
          <Link
            key={id}
            href={href(`/workout?focus=${id}`)}
            className="flex h-14 items-center justify-center rounded-[14px] bg-surface text-[16px] font-semibold"
          >
            {guide[id === "full" ? "fullBody" : id]}
          </Link>
        ))}
      </div>
    </main>
  );
}

function workingSets(day: WorkoutDay): number {
  return day.exercises.reduce((sum, slot) => sum + slot.sets, 0);
}

function muscleLine(day: WorkoutDay, locale: Parameters<typeof muscleName>[0]): string {
  const names = [...new Set(day.targetMuscles)].slice(0, 4).map((id) => muscleName(locale, id));
  return names.join(" · ");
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
