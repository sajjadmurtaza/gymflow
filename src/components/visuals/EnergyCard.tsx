"use client";

import Link from "next/link";
import { format } from "@/i18n";
import { goalLabel } from "@/i18n/guide";
import { lifeCopy } from "@/i18n/lifestyle";
import { useCopy } from "@/i18n/client";
import type { EnergyPlan } from "@/services/energy";

export function EnergyCard({ plan }: { plan: EnergyPlan }) {
  const { locale, guide, href } = useCopy();
  const copy = lifeCopy(locale);
  const delta = plan.start - plan.maintenance;
  return (
    <section className="mt-3 rounded-[24px] bg-surface p-5">
      <p className="text-[12px] font-medium uppercase tracking-[0.16em] text-muted">{copy.energyTitle}</p>
      <p className="mt-3 text-[40px] font-semibold leading-none">{format(copy.kcalDay, { count: plan.start })}</p>
      <p className="mt-3 text-[16px] font-semibold">{goalLabel(guide, plan.goal)}</p>
      {delta !== 0 && (
        <p className="mt-1 text-[14px] text-muted">
          {format(copy.kcalShift, { sign: delta > 0 ? "+" : "−", count: Math.abs(delta) })}
        </p>
      )}
      <p className="mt-1 text-[14px] text-muted">
        {copy.maintenance} · {format(copy.kcalDay, { count: plan.maintenance })}
      </p>
      <Link href={href("/nutrition")} className="mt-4 inline-block text-[14px] font-semibold text-lime">
        {copy.exploreNutrition}
      </Link>
    </section>
  );
}
