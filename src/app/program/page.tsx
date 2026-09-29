"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { choiceClass, PageHeader } from "@/components/ui/chrome";
import { ExerciseScene } from "@/components/visuals/ExerciseScene";
import { getExercise } from "@/data/exercises/catalog";
import { format, muscleName } from "@/i18n";
import { useCopy } from "@/i18n/client";
import { goalLabel } from "@/i18n/guide";
import type { Goal, Program, UserProfile, WorkoutDay } from "@/types";
import { sessionMinutes } from "@/engines/generator";
import { localizePlanName, nextPlanAction, programFits, workoutPathForDay } from "@/services/session-plan";
import { allowedCustomIds, loadActive, loadGym, loadProfile, loadProgram, rebuildProgram, saveProfile } from "@/services/storage";

export default function ProgramPage() {
  const { copy, guide, flow, href, locale } = useCopy();
  const [program, setProgram] = useState<Program | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [equipmentCount, setEquipmentCount] = useState(0);
  const [daysPerWeek, setDaysPerWeek] = useState(0);
  const [minutes, setMinutes] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    Promise.all([loadProgram(), loadGym(), loadProfile(), loadActive()]).then(async ([nextProgram, gym, profile, active]) => {
      let program = nextProgram;
      const extraIds = await allowedCustomIds();
      const fits = Boolean(program && profile && gym && programFits(program, gym.availableEquipment, profile.goal, profile.excludedExercises, profile.experience, extraIds));
      if (nextPlanAction(Boolean(active), fits) === "regenerate" && profile && gym) {
        program = await rebuildProgram(profile, gym.availableEquipment);
      }
      setProfile(profile ?? null);
      setProgram(program ?? null);
      setEquipmentCount(gym?.availableEquipment.length ?? 0);
      setDaysPerWeek(profile?.daysPerWeek ?? 0);
      setMinutes(profile?.sessionDurationMinutes ?? 0);
      setReady(true);
    });
  }, []);

  async function chooseGoal(goal: Goal) {
    if (!profile || profile.goal === goal) return;
    const saved = await saveProfile({ ...profile, goal });
    const gym = await loadGym();
    setProfile(saved);
    if (!gym) return;
    setProgram(await rebuildProgram(saved, gym.availableEquipment));
  }

  const names = flow.dayNames.split("|");
  const words = {
    upper: guide.upperBody,
    lower: guide.lowerBody,
    full: guide.fullBody,
    push: guide.chest,
    pull: guide.back,
    legs: guide.legs,
  };

  return (
    <main className="px-5 pb-4 pt-2">
      <PageHeader eyebrow={copy.programEyebrow} title={copy.programTitle} subtitle={guide.planLead} />
      {!ready ? null : !profile || equipmentCount === 0 || daysPerWeek === 0 || (program?.days.length ?? 0) === 0 ? (
        <section className="mt-6 rounded-[20px] bg-surface p-5">
          <h2 className="text-[22px] font-semibold">{guide.emptyGym}</h2>
          <p className="mt-2 text-[15px] text-muted">{guide.openGym}</p>
          <Link href={href("/gym")} className="mt-5 flex h-14 items-center justify-center rounded-[20px] bg-lime text-[17px] font-semibold text-graphite">
            {guide.openGym}
          </Link>
        </section>
      ) : (
      <>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Info label={guide.goalLabel} value={profile ? goalLabel(guide, profile.goal) : ""} />
        <Info label={flow.trainingDays} value={format(guide.daysPerWeek, { count: daysPerWeek })} />
        <Info label={guide.sessionLength} value={format(guide.aboutMinutes, { count: minutes })} />
        <Info label={copy.gymTitle} value={format(guide.basedOn, { count: equipmentCount })} />
      </div>
      {profile && (
        <div className="mt-4 grid grid-cols-2 gap-2">
          {(["fat_loss", "muscle_gain", "strength", "endurance", "general_fitness"] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => void chooseGoal(option)}
              className={`h-12 rounded-[14px] px-3 text-[15px] font-semibold ${choiceClass(profile.goal === option)} ${option === "general_fitness" ? "col-span-2" : ""}`}
            >
              {goalLabel(guide, option)}
            </button>
          ))}
        </div>
      )}
      <p className="mt-8 text-[13px] font-medium tracking-[0.14em] text-muted">{guide.howWeekWorks}</p>
      <div className="mt-4 space-y-3 md:grid md:grid-cols-2 md:gap-3 md:space-y-0">
        {(program?.days ?? []).map((day) => (
          <Link key={day.id} href={href(workoutPathForDay(day.dayOfWeek ?? 0))} className="block overflow-hidden rounded-[20px] bg-surface">
            {day.exercises[0] ? <ExerciseScene id={day.exercises[0].exerciseId} className="h-24 w-full md:h-40" flush /> : null}
            <div className="p-5">
            <p className="text-[13px] text-muted">{names[day.dayOfWeek ?? 0] ?? ""}</p>
            <p className="mt-1 text-[22px] font-semibold">{localizePlanName(day.name, words)}</p>
            <p className="mt-2 text-[15px] text-muscle">
              {trainedMuscles(day)
                .map((id) => muscleName(locale, id))
                .join(" · ")}
            </p>
            <p className="mt-2 text-[14px] text-muted">
              {day.exercises.length} · {format(guide.workingSets, { count: day.exercises.reduce((sum, slot) => sum + slot.sets, 0) })} ·{" "}
              {format(guide.aboutMinutes, { count: sessionMinutes(day.exercises) })}
            </p>
            <p className="mt-2 text-[13px] text-muted">{format(guide.programName, { name: localizePlanName(day.name, words) })}</p>
            <p className="mt-1 text-[14px] text-lime">{guide.viewWorkout}</p>
            </div>
          </Link>
        ))}
        {!program && <p className="text-muted">{guide.emptyGym}</p>}
      </div>
      {program && program.days[0] && (
        <p className="mt-4 text-[13px] text-muted">
          {format(guide.whyInPlan, {
            focus: trainedMuscles(program.days[0]).slice(0, 3).map((id) => muscleName(locale, id)).join(" · "),
          })}
        </p>
      )}
      </>
      )}
    </main>
  );
}

function trainedMuscles(day: WorkoutDay) {
  const trained = day.exercises.flatMap((slot) => getExercise(slot.exerciseId)?.primaryMuscles ?? []);
  return trained.length > 0 ? [...new Set(trained)] : day.targetMuscles;
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[16px] bg-surface p-4">
      <p className="text-[12px] text-muted">{label}</p>
      <p className="mt-1 text-[15px] font-semibold">{value}</p>
    </div>
  );
}
