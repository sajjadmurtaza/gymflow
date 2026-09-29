"use client";

import { useEffect, useRef, useState } from "react";
import { PageHeader, choiceClass } from "@/components/ui/chrome";
import { FOODS, FOOD_GROUPS, type FoodGroup, type PortionSize, type PortionVessel } from "@/data/foods";
import { format } from "@/i18n";
import { foodCopy, type FoodCopy } from "@/i18n/foods";
import { useCopy } from "@/i18n/client";
import { dayKey } from "@/services/day";
import { guideFoods, plateEnergy, portionEnergy, type PlateLine } from "@/services/food-guide";
import { loadMeal, saveTodayFoods } from "@/services/lifestyle";

const VISIBLE_FOODS = 8;

export default function FoodGuidePage() {
  const { locale } = useCopy();
  const copy = foodCopy(locale);
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<FoodGroup | null>(null);
  const [foodId, setFoodId] = useState<string | null>(null);
  const [portionIndex, setPortionIndex] = useState(1);
  const [lines, setLines] = useState<PlateLine[]>([]);
  const addPanel = useRef<HTMLElement>(null);
  const shown = guideFoods(query, group);
  const visible = shown.slice(0, VISIBLE_FOODS);
  const selected = FOODS.find((item) => item.id === foodId) ?? null;
  const energy = selected ? portionEnergy(selected, portionIndex) : null;
  const total = plateEnergy(lines);
  const hasRange = total.low !== total.high;

  useEffect(() => {
    let live = true;
    void loadMeal(dayKey()).then((meal) => {
      if (live && meal?.plate?.length) setLines(meal.plate);
    });
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    if (!foodId) return;
    addPanel.current?.scrollIntoView({ block: "nearest" });
  }, [foodId]);

  function remember(next: PlateLine[]) {
    setLines(next);
    void saveTodayFoods(dayKey(), next);
  }

  async function addFood(line: PlateLine) {
    const meal = await loadMeal(dayKey());
    const stored = meal?.plate ?? [];
    const next = [...(lines.length > stored.length ? lines : stored), line];
    remember(next);
  }

  return (
    <main className="px-5 pb-4 pt-2">
      <PageHeader title={copy.foodGuide} subtitle={copy.estimateNote} />
      <label className="mt-6 block text-[13px] font-medium tracking-[0.14em] text-muted" htmlFor="food-search">
        {copy.searchFood}
      </label>
      <input
        id="food-search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        className="mt-2 h-12 w-full rounded-[14px] bg-elevated px-4 text-[16px] outline-none"
      />
      <p className="mt-6 text-[13px] font-medium tracking-[0.14em] text-muted">{copy.chooseCategory}</p>
      <div className="mt-3 flex gap-2 overflow-x-auto">
        {FOOD_GROUPS.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setGroup((current) => (current === item ? null : item))}
            className={`h-10 shrink-0 rounded-full px-4 text-[14px] font-semibold ${choiceClass(group === item)}`}
          >
            {groupLabel(copy, item)}
          </button>
        ))}
      </div>
      <ul className="mt-4 max-h-56 space-y-2 overflow-y-auto">
        {visible.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => {
                setFoodId(item.id);
                setPortionIndex(1);
              }}
              className={`flex min-h-14 w-full items-center justify-between rounded-[14px] px-4 text-left ${choiceClass(foodId === item.id)}`}
            >
              <span className="text-[16px] font-semibold">{item.name}</span>
            </button>
          </li>
        ))}
      </ul>
      {query.trim() && shown.length === 0 ? <p className="mt-4 text-[15px] text-muted">{copy.noMatch}</p> : null}
      {shown.length > visible.length ? (
        <p className="mt-2 text-[13px] text-muted">{format(copy.moreFoods, { shown: visible.length, total: shown.length })}</p>
      ) : null}
      {selected && energy ? (
        <section ref={addPanel} className="mt-4 rounded-[20px] bg-surface p-5">
          <h2 className="text-[22px] font-semibold">{selected.name}</h2>
          <p className="mt-4 text-[13px] font-medium tracking-[0.14em] text-muted">{copy.portion}</p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {selected.portions.map((portion, index) => (
              <button
                key={`${portion.size}-${portion.vessel}`}
                type="button"
                onClick={() => setPortionIndex(index)}
                className={`min-h-16 rounded-[14px] px-2 text-[13px] font-semibold leading-tight ${choiceClass(portionIndex === index)}`}
              >
                {sizeLabel(copy, portion.size)} {vesselLabel(copy, portion.vessel)}
              </button>
            ))}
          </div>
          <p className="mt-5 text-[13px] font-medium tracking-[0.14em] text-muted">{copy.estimated}</p>
          <p className="mt-2 text-[28px] font-semibold leading-none">
            {energy.low === energy.high ? format(copy.approx, { count: energy.kcal }) : format(copy.approxRange, { low: energy.low, high: energy.high })}
          </p>
          <p className="mt-2 text-[14px] text-muted">{format(copy.per100, { count: selected.kcalPer100g })}</p>
          {selected.kind === "prepared" ? <p className="mt-2 text-[14px] text-muted">{copy.varies}</p> : null}
          <button
            type="button"
            onClick={() => {
              void addFood({ foodId: selected.id, portionIndex });
              setFoodId(null);
            }}
            className="mt-5 flex h-14 w-full items-center justify-center rounded-[20px] bg-lime text-[17px] font-semibold text-graphite"
          >
            {copy.addThis}
          </button>
        </section>
      ) : null}
      {lines.length > 0 ? (
        <section className="mt-6 rounded-[20px] bg-surface p-5">
          <h2 className="text-[18px] font-semibold">{copy.yourMeal}</h2>
          <ul className="mt-4 space-y-3">
            {lines.map((line, index) => {
              const food = FOODS.find((item) => item.id === line.foodId);
              const lineEnergy = food ? portionEnergy(food, line.portionIndex) : null;
              const portion = food?.portions[line.portionIndex];
              if (!food || !lineEnergy || !portion) return null;
              return (
                <li key={`${line.foodId}-${index}`} className="flex items-start justify-between gap-3">
                  <span>
                    <span className="block text-[16px] font-semibold">{food.name}</span>
                    <span className="mt-1 block text-[13px] text-muted">
                      {sizeLabel(copy, portion.size)} {vesselLabel(copy, portion.vessel)}
                    </span>
                  </span>
                  <span className="shrink-0 text-[15px] font-semibold tabular-nums">
                    {lineEnergy.low === lineEnergy.high
                      ? format(copy.approx, { count: lineEnergy.kcal })
                      : format(copy.approxRange, { low: lineEnergy.low, high: lineEnergy.high })}
                  </span>
                </li>
              );
            })}
          </ul>
          <p className="mt-5 text-[13px] font-medium tracking-[0.14em] text-muted">{copy.estimatedTotal}</p>
          <p className="mt-2 text-[28px] font-semibold leading-none">
            {hasRange ? format(copy.approxRange, { low: total.low, high: total.high }) : format(copy.approx, { count: total.kcal })}
          </p>
          <button type="button" onClick={() => remember([])} className="mt-5 text-[15px] font-semibold text-muted">
            {copy.clearMeal}
          </button>
        </section>
      ) : null}
    </main>
  );
}

function groupLabel(copy: FoodCopy, group: FoodGroup): string {
  return copy[group];
}

function sizeLabel(copy: FoodCopy, size: PortionSize): string {
  return copy[size];
}

function vesselLabel(copy: FoodCopy, vessel: PortionVessel): string {
  return copy[vessel];
}
