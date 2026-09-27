"use client";

import { useEffect, useState } from "react";
import { useCopy } from "@/i18n/client";
import { lifeCopy } from "@/i18n/lifestyle";
import { dayKey } from "@/services/day";
import { loadMeal, saveMeal, type MealCheckin } from "@/services/lifestyle";

const FIELDS = ["fruit", "protein", "goal"] as const;

export default function MealsPage() {
  const { locale } = useCopy();
  const copy = lifeCopy(locale);
  const [meal, setMeal] = useState<MealCheckin | null>(null);
  const labels = { fruit: copy.mealFruit, protein: copy.mealProtein, goal: copy.mealGoal };

  useEffect(() => {
    void loadMeal(dayKey()).then((saved) => setMeal(saved ?? null));
  }, []);

  async function toggle(field: (typeof FIELDS)[number]) {
    const day = dayKey();
    const next: MealCheckin = {
      id: day,
      day,
      fruit: meal?.fruit ?? false,
      protein: meal?.protein ?? false,
      goal: meal?.goal ?? false,
      [field]: !(meal?.[field] ?? false),
    };
    setMeal(await saveMeal(next));
  }

  return (
    <main className="px-5 pb-8 pt-12">
      <p className="text-[13px] font-medium tracking-[0.14em] text-muted">{copy.meals}</p>
      <h1 className="mt-2 text-[32px] font-semibold">{copy.mealsAsk}</h1>
      <div className="mt-8 space-y-2">
        {FIELDS.map((field) => {
          const on = meal?.[field] ?? false;
          return (
            <button
              key={field}
              type="button"
              onClick={() => void toggle(field)}
              className={`flex min-h-16 w-full items-center gap-3 rounded-[16px] px-4 text-left text-[16px] font-semibold ${
                on ? "bg-lime text-graphite" : "bg-surface text-ink"
              }`}
            >
              <span aria-hidden="true">{on ? "●" : "○"}</span>
              {labels[field]}
            </button>
          );
        })}
      </div>
    </main>
  );
}
