"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Icon, choiceClass } from "@/components/ui/chrome";
import { applyFeel } from "@/components/shell/AppShell";
import { useWallClock } from "@/components/shell/useWallClock";
import { BodyForm, type BodyDraft } from "@/components/profile/BodyForm";
import { DayArc, TimeScene, headerScene, heroMoment } from "@/components/visuals/DaySky";
import { EnergyCard } from "@/components/visuals/EnergyCard";
import { ExerciseScene } from "@/components/visuals/ExerciseScene";
import { AdviceCards } from "@/components/visuals/AdviceCards";
import { TodayLifestyle } from "@/components/visuals/TodayLifestyle";
import { RoutineCard } from "@/components/visuals/RoutineCard";
import { getExercise } from "@/data/exercises/catalog";
import { sessionMinutes } from "@/engines/generator";
import type { ActiveWorkoutRecord } from "@/services/storage";
import { exerciseName, format, muscleName } from "@/i18n";
import { useCopy } from "@/i18n/client";
import { goalLabel } from "@/i18n/guide";
import { lifeCopy } from "@/i18n/lifestyle";
import { teachCopy } from "@/i18n/teach";
import type { EquipmentId, Goal, Program, UserProfile, WorkoutDay, WorkoutSession } from "@/types";
import { dayPart, greetPart, greetTone, pointPercent, solarMinutes, type SolarClock } from "@/services/day";
import { energyPlan } from "@/services/energy";
import { dayChecks } from "@/services/lifestyle";
import { onSaved } from "@/services/saved";
import { daysAgo, summarizeSessions, trainedMinutes } from "@/services/stats";
import {
  completedToday,
  exercisePoint,
  plannedWeek,
  recommendToday,
  seenExercises,
} from "@/services/recommendations";
import { accessoryBand, activeFromDay, localizePlanName, nextPlanAction, programFits, recoveryExercises, slotRole, workoutPathForDay } from "@/services/session-plan";
import {
  allowedCustomIds,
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
  const now = useWallClock(true, 60_000);
  const [profile, setProfile] = useState<UserProfile | null | undefined>(undefined);
  const [solar, setSolar] = useState<SolarClock | null>(null);
  const [checks, setChecks] = useState({ done: 0, total: 0 });
  const [program, setProgram] = useState<Program | null>(null);
  const [history, setHistory] = useState<WorkoutSession[]>([]);
  const [active, setActive] = useState<ActiveWorkoutRecord | null>(null);
  const [equipment, setEquipment] = useState<EquipmentId[]>([]);
  const [name, setName] = useState("");
  const [days, setDays] = useState(3);
  const [feel, setFeel] = useState<"woman" | "man" | "skip" | null>(null);
  const [goal, setGoal] = useState<Goal | null>(null);
  const [experience, setExperience] = useState<"beginner" | "intermediate" | "advanced">("beginner");
  const [body, setBody] = useState<BodyDraft>({ age: "", sex: null, heightCm: "", weightKg: "", activity: null });
  const [dismissed, setDismissed] = useState<string[]>([]);

  useEffect(() => {
    let live = true;
    const load = () => {
      void Promise.all([loadProfile(), loadProgram(), loadHistory(), loadActive(), loadGym(), loadDismissedAdvice()]).then(
        async ([nextProfile, nextProgram, nextHistory, nextActive, gym, dismissedIds]) => {
          if (!live) return;
          const extraIds = await allowedCustomIds();
          let program = nextProgram;
          const fits = Boolean(program && nextProfile && gym && programFits(program, gym.availableEquipment, nextProfile.goal, nextProfile.excludedExercises, nextProfile.experience, extraIds));
          if (nextPlanAction(Boolean(nextActive), fits) === "regenerate" && nextProfile && gym) {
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
    };
    load();
    const onShow = () => {
      if (document.visibilityState === "visible") load();
    };
    document.addEventListener("visibilitychange", onShow);
    window.addEventListener("focus", onShow);
    const stopSaved = onSaved(load);
    return () => {
      live = false;
      stopSaved();
      document.removeEventListener("visibilitychange", onShow);
      window.removeEventListener("focus", onShow);
    };
  }, []);

  useEffect(() => {
    let live = true;
    const load = () => {
      void dayChecks(Date.now()).then((next) => {
        if (live) setChecks(next);
      });
    };
    load();
    const onShow = () => {
      if (document.visibilityState === "visible") load();
    };
    document.addEventListener("visibilitychange", onShow);
    window.addEventListener("focus", onShow);
    const stopSaved = onSaved(load);
    return () => {
      live = false;
      stopSaved();
      document.removeEventListener("visibilitychange", onShow);
      window.removeEventListener("focus", onShow);
    };
  }, []);

  useEffect(() => {
    if (typeof navigator === "undefined" || !navigator.permissions?.query) return;
    let live = true;
    void navigator.permissions
      .query({ name: "geolocation" })
      .then((status) => {
        if (!live || status.state !== "granted") return;
        navigator.geolocation.getCurrentPosition((position) => {
          if (!live) return;
          setSolar(solarMinutes(position.coords.latitude, position.coords.longitude, new Date()));
        });
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, []);

  const clock = new Date(now);
  const minutes = clock.getHours() * 60 + clock.getMinutes();
  const shown = greetPart(dayPart(clock.getHours()), minutes, solar);
  const tone = greetTone(dayPart(clock.getHours()), minutes, solar);
  const greet =
    shown === "morning" ? copy.homeMorning : shown === "afternoon" ? copy.homeAfternoon : shown === "evening" ? copy.homeEvening : copy.homeNight;

  if (profile === undefined) {
    return (
      <main className="px-5 pt-2 text-muted">
        <p>{copy.homeToday}</p>
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="px-5 pb-10 pt-2">
        <p className="text-[15px] text-muted">{greet}</p>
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
              className={`h-12 rounded-[14px] px-3 text-[15px] font-semibold ${choiceClass(goal === option)} ${option === "general_fitness" ? "col-span-2" : ""}`}
            >
              {goalLabel(guide, option)}
            </button>
          ))}
        </div>
        <p className="mt-6 text-[13px] text-muted">{teachCopy(locale).addressAsk}</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              setFeel("woman");
              applyFeel("woman");
            }}
            className={`h-14 rounded-[14px] text-[17px] font-semibold ${choiceClass(feel === "woman")}`}
          >
            {flow.feelWoman}
          </button>
          <button
            type="button"
            onClick={() => {
              setFeel("man");
              applyFeel("man");
            }}
            className={`h-14 rounded-[14px] text-[17px] font-semibold ${choiceClass(feel === "man")}`}
          >
            {flow.feelMan}
          </button>
          <button
            type="button"
            onClick={() => {
              setFeel("skip");
              applyFeel(undefined);
            }}
            className={`col-span-2 h-14 rounded-[14px] text-[17px] font-semibold ${choiceClass(feel === "skip")}`}
          >
            {teachCopy(locale).preferNot}
          </button>
        </div>
        <p className="mt-6 text-[13px] text-muted">{teachCopy(locale).experience}</p>
        <div className="mt-3 grid gap-2">
          {([
            ["beginner", teachCopy(locale).newLifter],
            ["intermediate", teachCopy(locale).someExperience],
            ["advanced", teachCopy(locale).experienced],
          ] as const).map(([id, label]) => (
            <button key={id} type="button" onClick={() => setExperience(id)} className={`h-12 rounded-[14px] text-[15px] font-semibold ${choiceClass(experience === id)}`}>
              {label}
            </button>
          ))}
        </div>
        <p className="mt-6 text-[13px] text-muted">{flow.trainingDays}</p>
        <div className="mt-3 grid grid-cols-4 gap-2">
          {[2, 3, 4, 5].map((count) => (
            <button
              key={count}
              type="button"
              onClick={() => setDays(count)}
              className={`h-14 rounded-[14px] text-[17px] font-semibold ${choiceClass(days === count)}`}
            >
              {count}
            </button>
          ))}
        </div>
        <BodyForm hideSex={false} showActivityNote={false} draft={body} onChange={setBody} />
        {(!name.trim() || !feel || !goal || !body.sex || !body.age || !body.heightCm || !body.weightKg || !body.activity) && (
          <p className="mt-6 text-[15px] text-muted">
            {`${flow.stillNeeded}: ${[
              !name.trim() ? flow.yourName : "",
              !goal ? flow.yourGoal : "",
              !feel ? teachCopy(locale).addressAsk : "",
              !body.sex ? lifeCopy(locale).sex : "",
              !body.age ? lifeCopy(locale).age : "",
              !body.heightCm ? lifeCopy(locale).heightCm : "",
              !body.weightKg ? lifeCopy(locale).weightKg : "",
              !body.activity ? lifeCopy(locale).activity : "",
            ]
              .filter(Boolean)
              .join(" · ")}`}
          </p>
        )}
        <button
          type="button"
          disabled={!name.trim() || !feel || !goal || !body.sex || !energyPlan({
            age: Number(body.age),
            sex: body.sex ?? undefined,
            heightCm: Number(body.heightCm),
            weightKg: Number(body.weightKg),
            activity: body.activity ?? undefined,
            goal: goal ?? undefined,
          })}
          className="mt-8 h-14 w-full rounded-[20px] bg-lime text-[17px] font-semibold text-graphite disabled:opacity-40"
          onClick={() => {
            const now = new Date();
            const next: UserProfile = {
              id: "local-user",
              name: name.trim(),
              goal: goal ?? "muscle_gain",
              experience,
              daysPerWeek: days,
              sessionDurationMinutes: 45,
              trainingPreference: "machines",
              bodyFocus: "balanced",
              excludedExercises: [],
              limitations: [],
              feel: feel === "woman" || feel === "man" ? feel : undefined,
              age: Number(body.age),
              sex: body.sex ?? undefined,
              heightCm: Number(body.heightCm),
              weightKg: Number(body.weightKg),
              activity: body.activity ?? undefined,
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
    weekPlanned: program?.days.length || profile.daysPerWeek,
    dismissed,
    sets: firstExercise?.sets ?? 4,
    reps: firstExercise ? `${firstExercise.repRange.min}–${firstExercise.repRange.max}` : "8–12",
  });
  const detail = firstExercise
    ? exerciseName(locale, firstExercise.exerciseId)
      : upcoming
        ? planName(upcoming.name, guide)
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

  const sessionTitle = today && equipmentCount > 0 && today.exercises.length > 0 ? planName(today.name, guide) : "";
  const trainedToday = completedToday(history);
  const sessionDone = Boolean(today) && trainedToday;
  const loggedSets = active?.session.exercises.reduce((sum, log) => sum + log.sets.length, 0) ?? 0;
  const exercisePercent = exercisePoint(loggedSets, today ? workingSets(today) : 0, sessionDone);
  const dayCopy = lifeCopy(locale);
  const context = sessionTitle && trainedToday
    ? format(dayCopy.sessionDone, { name: sessionTitle })
    : sessionTitle
      ? format(dayCopy.sessionReady, { name: sessionTitle })
      : tone === "recover"
        ? copy.homeRecover
        : copy.homeLight;
  const dateLine = new Intl.DateTimeFormat(locale, { weekday: "long", month: "long", day: "numeric" }).format(clock);
  const moment = heroMoment({
    part: shown,
    training: Boolean(sessionTitle),
    done: trainedToday,
    home: equipment.length > 0 && equipment.every((id) => id === "bodyweight"),
    lower: Boolean(today && /lower|leg/i.test(today.name)),
  });

  return (
    <main className="px-5 pb-28 pt-2 lg:pb-10 xl:grid xl:grid-cols-[minmax(0,1fr)_300px] xl:items-start xl:gap-8">
      <div>
      <header className="relative min-h-[228px] overflow-hidden rounded-[28px] bg-graphite md:min-h-[260px]">
        <TimeScene moment={moment} src={headerScene(moment, profile?.feel)} />
        <div className="relative z-10 max-w-[17rem] px-5 pb-5 pt-5">
          {profile.name ? <p className="text-[12px] font-medium uppercase tracking-[0.16em] text-ink/80">{greet}</p> : null}
          <h1 className="mt-2 text-[34px] font-semibold leading-none">{profile.name || greet}</h1>
          <p className="mt-3 text-[15px] text-ink/75">{dateLine}</p>
          <p className="mt-4 max-w-[16rem] text-[15px] md:max-w-md">{context}</p>
          {checks.total > 0 ? <DayArc done={checks.done} total={checks.total} /> : null}
          {checks.total > 0 ? (
            <p className="mt-2 text-[13px] text-ink/70">{format(dayCopy.checkIns, { done: checks.done, total: checks.total })}</p>
          ) : null}
        </div>
      </header>

      {active && (
        <button
          type="button"
          onClick={() => router.push(href("/workout"))}
          className="mt-6 flex h-14 w-full items-center justify-center rounded-[20px] bg-lime text-[17px] font-semibold text-graphite"
        >
          {flow.resume}
        </button>
      )}

      <p className="mt-6 text-[13px] font-medium tracking-[0.14em] text-muted">
        {today || equipmentCount === 0 ? flow.forYouToday : flow.nextUp}
      </p>
      {today && equipmentCount > 0 && today.exercises.length > 0 ? (
        <section className="relative mt-3 overflow-hidden rounded-[24px] bg-surface">
          {firstExercise && (
            <div className="relative">
              <ExerciseScene id={firstExercise.exerciseId} className="h-48 w-full object-cover md:h-64" flush eager />
              <div className="absolute inset-x-0 bottom-0 flex justify-between bg-gradient-to-t from-surface to-transparent px-5 pb-3 pt-14 text-[13px]">
                <span>{format(guide.workingSets, { count: planned })}</span>
                <span>{format(guide.aboutMinutes, { count: sessionMinutes(today.exercises) })}</span>
              </div>
            </div>
          )}
          <div className={`px-5 ${active ? "pb-5" : ""}`}>
            <p className="text-[12px] font-medium uppercase tracking-[0.16em] text-lime">{guide.recommended}</p>
            <h2 className="mt-2 flex items-center gap-2 text-[28px] font-semibold">
              {planName(today.name, guide)}
              {sessionDone ? <DoneCheck /> : null}
            </h2>
            <p className="mt-2 text-[15px] font-semibold tabular-nums text-lime">{exercisePercent}%</p>
            <MuscleSplit day={today} />
            <SessionMoves day={today} />
            <p className="mt-2 text-[14px] text-muted">{format(guide.whyInPlan, { focus: mainMuscleLine(today, locale) })}</p>
          </div>
          {!active && (
            <button
              type="button"
              onClick={() => void openRecommended()}
              className="mb-5 mt-5 flex h-14 w-full items-center justify-center rounded-[20px] bg-lime text-[17px] font-semibold text-graphite"
            >
              {sessionDone ? flow.again : flow.openSession}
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
        <section className="relative mt-3 overflow-hidden rounded-[24px] bg-surface">
          {upcoming?.exercises[0] && recovery.length === 0 && (
            <div className="relative">
              <ExerciseScene id={upcoming.exercises[0].exerciseId} className="h-48 w-full object-cover md:h-64" flush />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-surface to-transparent px-5 pb-3 pt-14 text-[13px]">
                {format(guide.aboutMinutes, { count: sessionMinutes(upcoming.exercises) })}
              </div>
            </div>
          )}
          <div className="px-5">
            <p className="text-[12px] font-medium uppercase tracking-[0.16em] text-lime">{guide.recommended}</p>
            <h2 className="mt-1 flex items-center gap-2 text-[28px] font-semibold">
              {recovery.length > 0 ? flow.easyCardio : planName(upcoming?.name ?? "", guide)}
            </h2>
            <p className="mt-2 text-[15px] text-muted">
              {recovery.length > 0
                ? recovery.map((exercise) => exerciseName(locale, exercise.id)).join(" · ")
                : upcoming
                  ? muscleLine(upcoming, locale)
                  : ""}
            </p>
            {recovery.length === 0 && upcoming ? <SessionMoves day={upcoming} /> : null}
          </div>
          <button
            type="button"
            onClick={openRecommended}
            className="mb-5 mt-5 flex h-14 w-full items-center justify-center rounded-[20px] bg-lime text-[17px] font-semibold text-graphite"
          >
            {flow.openSession}
          </button>
        </section>
      )}

      <AdviceCards items={advice} nextName={detail} marks={plannedWeek(program?.days ?? [], history)} onChange={setDismissed} />

      {profile && (
        <TodayLifestyle
          trainingDone={completedToday(history)}
          compact={Boolean(active)}
          adviceCount={advice.length}
          hasWorkout={Boolean(today)}
          muscles={today ? today.exercises.flatMap((slot) => getExercise(slot.exerciseId)?.primaryMuscles ?? []) : []}
          activity={profile.activity}
        />
      )}
      {(() => {
        const plan = energyPlan(profile);
        return plan ? <EnergyCard plan={plan} /> : null;
      })()}
      </div>
      <div className="xl:sticky xl:top-4">
      {profile ? <RoutineCard /> : null}

      <WeekStrip
        names={flow.dayNames.split("|")}
        todayIndex={mondayIndex(clock)}
        marks={plannedWeek(program?.days ?? [], history, clock)}
        label={guide.thisWeek}
        count={`${stats.thisWeek} / ${program?.days.length || profile.daysPerWeek} · ${pointPercent(stats.thisWeek, program?.days.length || profile.daysPerWeek)}%`}
      />

      {stats.last?.completedAt && (
        <section className="mt-3 rounded-[20px] bg-surface p-5">
          <p className="text-[13px] text-muted">{guide.lastWorkout}</p>
          <p className="mt-1 text-[17px] font-semibold">
            {daysAgo(stats.last.completedAt) === 1 ? guide.dayAgo : format(guide.daysAgo, { count: daysAgo(stats.last.completedAt) })}
          </p>
          <p className="mt-1 text-[14px] text-muted">
            {format(guide.minutes, { count: trainedMinutes(stats.last) })}
          </p>
        </section>
      )}
      </div>
    </main>
  );
}

function SessionMoves({ day }: { day: WorkoutDay }) {
  const { locale, flow, guide } = useCopy();
  const teach = teachCopy(locale);
  const bands = [
    ["main", teach.primary],
    ["back", teach.backAccessory],
    ["arm", teach.armAccessory],
    ["core", teach.coreAccessory],
  ] as const;
  const trainsAbs = day.exercises.some((slot) => getExercise(slot.exerciseId)?.primaryMuscles.includes("abs"));
  return (
    <div className="mt-3">
      {trainsAbs ? <p className="text-[14px] text-muted">{guide.absEvery}</p> : null}
      {bands.map(([band, label]) => {
        const rows = day.exercises.filter((slot) => {
          if (slot.accessoryType === "arms") return band === "arm";
          if (slot.accessoryType === "core") return band === "core";
          if (slot.accessoryType === "back") return band === "back";
          if (slot.role === "main") return band === "main";
          return accessoryBand(day, slot) === band;
        });
        if (rows.length === 0) return null;
        return (
          <div key={band} className="mt-3">
            <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-muted">{label}</p>
            <ul className="mt-2 space-y-3">
              {rows.map((slot) => (
                <li key={slot.exerciseId} className="flex items-center justify-between gap-3">
                  <span className="min-w-0 truncate text-[15px] font-semibold">{exerciseName(locale, slot.exerciseId)}</span>
                  <span className="shrink-0 rounded-full bg-lime px-2.5 py-1 text-[13px] font-semibold tabular-nums text-graphite">
                    {format(flow.setsLine, { sets: slot.sets, range: `${slot.repRange.min}–${slot.repRange.max}` })}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
      {day.exercises.some((slot) => accessoryBand(day, slot) !== "main") ? (
        <p className="mt-3 text-[14px] text-muted">{teach.whyAccessory}</p>
      ) : null}
    </div>
  );
}

function MuscleSplit({ day }: { day: WorkoutDay }) {
  const { locale } = useCopy();
  const teach = teachCopy(locale);
  const main = new Set<string>();
  const extra = new Set<string>();
  for (const slot of day.exercises) {
    const exercise = getExercise(slot.exerciseId);
    const bucket = slotRole(day, slot) === "accessory" ? extra : main;
    for (const id of exercise?.primaryMuscles ?? []) bucket.add(muscleName(locale, id));
  }
  return (
    <div className="mt-2 space-y-1 text-[15px]">
      {main.size > 0 ? (
        <p>
          <span className="text-muted">{teach.primary} </span>
          <span className="text-muscle">{[...main].join(" · ")}</span>
        </p>
      ) : null}
      {extra.size > 0 ? (
        <p>
          <span className="text-muted">{teach.accessory} </span>
          <span className="text-muscle-soft">{[...extra].join(" · ")}</span>
        </p>
      ) : null}
    </div>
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
  return [...new Set(ids)].map((id) => muscleName(locale, id)).join(" · ");
}

function mainMuscleLine(day: WorkoutDay, locale: Parameters<typeof muscleName>[0]): string {
  const trained = day.exercises
    .filter((slot) => slotRole(day, slot) === "main")
    .flatMap((slot) => getExercise(slot.exerciseId)?.primaryMuscles ?? []);
  const ids = trained.length > 0 ? trained : day.targetMuscles;
  return [...new Set(ids)].map((id) => muscleName(locale, id)).join(" · ");
}

function DoneCheck() {
  return (
    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-lime text-graphite" aria-hidden="true">
      <Icon name="check" className="h-3.5 w-3.5" />
    </span>
  );
}

function planName(name: string, guide: { upperBody: string; lowerBody: string; fullBody: string; chest: string; back: string; legs: string }): string {
  return localizePlanName(name, {
    upper: guide.upperBody,
    lower: guide.lowerBody,
    full: guide.fullBody,
    push: guide.chest,
    pull: guide.back,
    legs: guide.legs,
  });
}

function WeekStrip({
  names,
  todayIndex,
  marks,
  label,
  count,
}: {
  names: string[];
  todayIndex: number;
  marks: { dayOfWeek: number; done: boolean }[];
  label: string;
  count: string;
}) {
  const planned = new Set(marks.map((mark) => mark.dayOfWeek));
  const done = new Set(marks.filter((mark) => mark.done).map((mark) => mark.dayOfWeek));
  return (
    <section className="mt-6 rounded-[20px] bg-surface px-3 py-4">
      <div className="flex items-baseline justify-between px-1">
        <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-muted">{label}</p>
        <p className="text-[15px] font-semibold tabular-nums">{count}</p>
      </div>
      <div className="mt-3 grid grid-cols-7 gap-1">
        {names.map((name, index) => {
          const today = index === todayIndex;
          return (
            <div key={index} className={`flex flex-col items-center rounded-[12px] py-2 ${today ? "bg-elevated" : ""}`}>
              <span className={`text-[11px] ${today ? "text-lime" : "text-muted"}`}>{name}</span>
              <span
                className={`mt-2 h-2 w-2 rounded-full ${done.has(index) ? "bg-lime shadow-[0_0_8px_var(--color-lime)]" : planned.has(index) ? "bg-white/25" : "bg-transparent"}`}
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}
