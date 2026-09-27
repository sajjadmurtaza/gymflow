"use client";

import { format } from "@/i18n";
import { lifeCopy } from "@/i18n/lifestyle";
import { useCopy } from "@/i18n/client";
import type { EnergyPlan } from "@/services/energy";

export function EnergyCard({ plan }: { plan: EnergyPlan }) {
  const { locale } = useCopy();
  const copy = lifeCopy(locale);
  const aimCopy = {
    high: copy.aimLoseHigh,
    low: copy.aimGainLow,
    "fit-lose": copy.aimLoseFit,
    "fit-gain": copy.aimGainFit,
    keep: copy.aimKeep,
  }[plan.reason];
  const goalLine =
    plan.low === plan.high ? format(copy.kcalDay, { count: plan.start }) : format(copy.kcalRange, { low: plan.low, high: plan.high });
  return (
    <section className="mt-3 rounded-[20px] bg-surface p-4">
      <p className="text-[13px] font-medium tracking-[0.14em] text-muted">{copy.energyTitle}</p>
      <p className="mt-2 text-[15px]">{format(aimCopy, { bmi: plan.bmi })}</p>
      <p className="mt-2 text-[28px] font-semibold">{format(copy.kcalDay, { count: plan.start })}</p>
      {plan.weeklyKg > 0 && <p className="mt-1 text-[14px] text-muted">{format(copy.weeklyKg, { kg: plan.weeklyKg })}</p>}
      <p className="mt-1 text-[14px] text-muted">{copy.forGoal}</p>
      {plan.low !== plan.high && <p className="mt-1 text-[15px]">{goalLine}</p>}
      <p className="mt-3 text-[14px]">
        {copy.maintenance} · {format(copy.kcalDay, { count: plan.maintenance })}
      </p>
      <p className="mt-1 text-[14px] text-muted">
        {copy.bmrLabel} · {format(copy.kcalDay, { count: plan.bmr })}
      </p>
      <p className="mt-1 text-[14px] text-muted">
        {copy.bmiLabel} · {plan.bmi}
      </p>
      <p className="mt-3 text-[15px]">
        {
          {
            sedentary: copy.actStepSit,
            light: copy.actStepLight,
            moderate: copy.actStepModerate,
            very: copy.actStepVery,
            extreme: copy.actStepExtreme,
          }[plan.activity]
        }
      </p>
      <p className="mt-3 text-[13px] text-muted">{copy.energyNote}</p>
    </section>
  );
}
