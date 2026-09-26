"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { format, muscleName } from "@/i18n";
import { useCopy } from "@/i18n/client";
import type { Program } from "@/types";
import { localizePlanName } from "@/services/session-plan";
import { loadGym, loadProfile, loadProgram } from "@/services/storage";

export default function ProgramPage() {
  const { copy, guide, flow, href, locale } = useCopy();
  const [program, setProgram] = useState<Program | null>(null);
  const [equipmentCount, setEquipmentCount] = useState(0);
  const [daysPerWeek, setDaysPerWeek] = useState(0);
  const [minutes, setMinutes] = useState(0);

  useEffect(() => {
    Promise.all([loadProgram(), loadGym(), loadProfile()]).then(([nextProgram, gym, profile]) => {
      setProgram(nextProgram ?? null);
      setEquipmentCount(gym?.availableEquipment.length ?? 0);
      setDaysPerWeek(profile?.daysPerWeek ?? 0);
      setMinutes(profile?.sessionDurationMinutes ?? 0);
    });
  }, []);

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
    <main className="px-5 pb-8 pt-12">
      <p className="text-[13px] font-medium tracking-[0.14em] text-muted">{copy.programEyebrow}</p>
      <h1 className="mt-2 text-[32px] font-semibold">{copy.programTitle}</h1>
      <p className="mt-2 text-[15px] text-muted">{guide.planLead}</p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Info label={guide.goalLabel} value={guide.goalMuscle} />
        <Info label={flow.trainingDays} value={format(guide.daysPerWeek, { count: daysPerWeek })} />
        <Info label={guide.sessionLength} value={format(guide.aboutMinutes, { count: minutes })} />
        <Info label={copy.gymTitle} value={format(guide.basedOn, { count: equipmentCount })} />
      </div>
      <p className="mt-8 text-[13px] font-medium tracking-[0.14em] text-muted">{guide.howWeekWorks}</p>
      <div className="mt-4 space-y-3">
        {(program?.days ?? []).map((day) => (
          <Link key={day.id} href={href(`/workout?day=${day.id}`)} className="block rounded-[20px] bg-surface p-5">
            <p className="text-[13px] text-muted">{names[day.dayOfWeek ?? 0] ?? ""}</p>
            <p className="mt-1 text-[22px] font-semibold">{localizePlanName(day.name, words)}</p>
            <p className="mt-2 text-[15px] text-muscle">
              {day.targetMuscles.slice(0, 4).map((id) => muscleName(locale, id)).join(" · ")}
            </p>
            <p className="mt-2 text-[14px] text-muted">
              {day.exercises.length} · {format(guide.workingSets, { count: day.exercises.reduce((sum, slot) => sum + slot.sets, 0) })} ·{" "}
              {format(guide.aboutMinutes, { count: day.estimatedDurationMinutes })}
            </p>
            <p className="mt-2 text-[13px] text-muted">{format(guide.programName, { name: localizePlanName(day.name, words) })}</p>
            <p className="mt-1 text-[14px] text-lime">{guide.viewWorkout}</p>
          </Link>
        ))}
        {!program && <p className="text-muted">{guide.emptyGym}</p>}
      </div>
      {program && program.days[0] && (
        <p className="mt-4 text-[13px] text-muted">
          {format(guide.whyInPlan, {
            focus: program.days[0].targetMuscles.slice(0, 3).map((id) => muscleName(locale, id)).join(" · "),
          })}
        </p>
      )}
    </main>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-[16px] bg-surface p-4">
      <p className="text-[12px] text-muted">{label}</p>
      <p className="mt-1 text-[15px] font-semibold">{value}</p>
    </div>
  );
}
