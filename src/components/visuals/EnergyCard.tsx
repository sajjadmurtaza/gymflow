"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { FOODS } from "@/data/foods";
import { format } from "@/i18n";
import { goalLabel } from "@/i18n/guide";
import { foodCopy } from "@/i18n/foods";
import { lifeCopy } from "@/i18n/lifestyle";
import { useCopy } from "@/i18n/client";
import { dayKey } from "@/services/day";
import type { EnergyPlan } from "@/services/energy";
import { portionEnergy } from "@/services/food-guide";
import { loadMeal, saveEatenKcal } from "@/services/lifestyle";

export function EnergyCard({ plan }: { plan: EnergyPlan }) {
  const { locale, guide, href } = useCopy();
  const copy = lifeCopy(locale);
  const foods = foodCopy(locale);
  const delta = plan.start - plan.maintenance;
  const [eaten, setEaten] = useState("");
  const [saved, setSaved] = useState<number | null>(null);
  const [plate, setPlate] = useState<{ foodId: string; portionIndex: number }[]>([]);

  useEffect(() => {
    let live = true;
    void loadMeal(dayKey()).then((meal) => {
      if (!live) return;
      setPlate(meal?.plate ?? []);
      if (meal?.eatenKcal === undefined) return;
      setSaved(meal.eatenKcal);
      setEaten(String(meal.eatenKcal));
    });
    return () => {
      live = false;
    };
  }, []);

  function remember(nextValue = eaten) {
    const trimmed = nextValue.trim();
    if (!trimmed) {
      setSaved(null);
      setPlate([]);
      void saveEatenKcal(dayKey(), null);
      return;
    }
    if (!/^\d{1,5}$/.test(trimmed)) {
      setEaten(saved === null ? "" : String(saved));
      return;
    }
    const next = Math.min(20000, Number(trimmed));
    setSaved(next);
    setEaten(String(next));
    void saveEatenKcal(dayKey(), next);
  }

  const left = saved === null ? null : plan.start - saved;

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
      {plate.length > 0 ? (
        <ul className="mt-4 space-y-2">
          {plate.map((line, index) => {
            const food = FOODS.find((item) => item.id === line.foodId);
            const lineEnergy = food ? portionEnergy(food, line.portionIndex) : null;
            if (!food || !lineEnergy) return null;
            return (
              <li key={`${line.foodId}-${index}`} className="flex items-center justify-between text-[15px]">
                <span>{food.name}</span>
                <span className="font-semibold tabular-nums">{format(foods.approx, { count: lineEnergy.kcal })}</span>
              </li>
            );
          })}
        </ul>
      ) : null}
      <label className="mt-5 block text-[13px] font-medium text-muted" htmlFor="eaten-kcal">
        {copy.eatenToday}
      </label>
      <input
        id="eaten-kcal"
        inputMode="numeric"
        value={eaten}
        placeholder={copy.eatenAdd}
        onChange={(event) => {
          const nextValue = event.target.value;
          setEaten(nextValue);
          const trimmed = nextValue.trim();
          if (!/^\d{1,5}$/.test(trimmed)) return;
          const next = Math.min(20000, Number(trimmed));
          setSaved(next);
          setPlate([]);
          void saveEatenKcal(dayKey(), next);
        }}
        onBlur={() => remember()}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.currentTarget.blur();
        }}
        className="mt-2 h-12 w-full rounded-[14px] bg-elevated px-4 text-[18px] font-semibold outline-none placeholder:text-[15px] placeholder:font-normal placeholder:text-muted"
      />
      {left !== null ? (
        <p className="mt-2 text-[14px] text-muted">{format(left >= 0 ? copy.eatenLeft : copy.eatenOver, { count: Math.abs(left) })}</p>
      ) : null}
      <Link href={href("/nutrition/guide")} className="mt-5 flex h-14 w-full items-center justify-center rounded-[20px] bg-lime text-[17px] font-semibold text-graphite">
        {foods.foodGuide}
      </Link>
      <Link href={href("/nutrition")} className="mt-4 inline-block text-[14px] font-semibold text-lime">
        {copy.exploreNutrition}
      </Link>
    </section>
  );
}
