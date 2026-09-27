"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/ui/chrome";
import { format } from "@/i18n";
import { goalLabel } from "@/i18n/guide";
import { lifeCopy, type LifeCopy } from "@/i18n/lifestyle";
import { useCopy } from "@/i18n/client";
import { energyPlan } from "@/services/energy";
import { loadProfile } from "@/services/storage";
import type { ActivityLevel, UserProfile } from "@/types";

const EXAMPLES = [20, 52, 130, 155, 580, 880];

export default function NutritionPage() {
  const { locale, guide, href, flow } = useCopy();
  const copy = lifeCopy(locale);
  const [profile, setProfile] = useState<UserProfile | null | undefined>(undefined);

  useEffect(() => {
    void loadProfile().then((saved) => setProfile(saved ?? null));
  }, []);

  const plan = profile ? energyPlan(profile) : null;
  if (profile === undefined) return <main className="px-5 pt-2" />;
  if (!plan || !profile) {
    return (
      <main className="px-5 pb-8 pt-2">
        <PageHeader title={copy.nutritionPage} />
        <section className="mt-6 rounded-[20px] bg-surface p-5">
          <p className="text-[15px] text-muted">{copy.nutritionEmpty}</p>
          <Link href={href("/settings")} className="mt-5 flex h-14 items-center justify-center rounded-[20px] bg-lime text-[17px] font-semibold text-graphite">
            {flow.settings}
          </Link>
        </section>
      </main>
    );
  }

  const foods = copy.densityFoods.split("|");
  const aimCopy = plan.aim === "gain" ? copy.goalGain : plan.aim === "lose" ? copy.goalLose : copy.goalKeep;
  const aimFoods = (plan.aim === "gain" ? copy.gainList : plan.aim === "lose" ? copy.loseList : copy.keepList).split("|");
  const activity = activityName(copy, plan.activity);
  const restingShare = plan.maintenance > 0 ? Math.round((plan.bmr / plan.maintenance) * 100) : 0;
  const span = Math.max(plan.high - plan.low, 1);
  const marker = Math.min(100, Math.max(0, ((plan.start - plan.low) / span) * 100));

  return (
    <main className="px-5 pb-10 pt-2">
      <PageHeader title={copy.nutritionPage} subtitle={copy.energyTitle} />
      <p className="mt-8 text-[40px] font-semibold leading-none">{format(copy.kcalDay, { count: plan.start })}</p>
      <p className="mt-3 text-[17px] font-semibold">{goalLabel(guide, plan.goal)}</p>
      {plan.low !== plan.high && (
        <div className="mt-6">
          <p className="text-[13px] text-muted">{format(copy.kcalRange, { low: plan.low, high: plan.high })}</p>
          <div className="relative mt-3 h-2 rounded-full bg-elevated">
            <span className="absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-lime" style={{ left: `calc(${marker}% - 8px)` }} />
          </div>
        </div>
      )}
      <p className="mt-4 text-[15px] text-muted">
        {copy.maintenance} · {format(copy.kcalDay, { count: plan.maintenance })}
      </p>

      <section className="mt-10">
        <h2 className="text-[22px] font-semibold">{copy.densityTitle}</h2>
        <div className="mt-2 flex justify-between text-[12px] text-muted">
          <span>{copy.densityLow}</span>
          <span className="text-end">{copy.densityHigh}</span>
        </div>
        <div className="mt-4 flex h-36 items-end gap-2">
          {EXAMPLES.map((kcal, index) => (
            <div key={foods[index] ?? index} className="flex h-full flex-1 flex-col justify-end">
              <div
                className="w-full rounded-t-[14px]"
                style={{
                  height: `${Math.max(12, (kcal / EXAMPLES[EXAMPLES.length - 1]!) * 100)}%`,
                  background: `color-mix(in srgb, var(--color-lime) ${100 - index * 14}%, var(--color-warn))`,
                }}
              />
              <p className="mt-2 text-center text-[12px] text-muted">{foods[index]}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-[13px] leading-snug text-muted">{copy.densityNote}</p>
      </section>

      <section className="mt-10 rounded-[28px] bg-surface px-4 py-5">
        <h2 className="text-[22px] font-semibold">{copy.sameTitle}</h2>
        <p className="mt-2 text-[15px] leading-snug text-muted">{copy.sameNote}</p>
        <div className="mt-6 grid grid-cols-[1fr_auto_1fr] items-end gap-2">
          <figure>
            <FruitBowl className="mx-auto h-24 w-full text-lime" />
            <figcaption className="mt-2 text-center text-[15px] font-semibold leading-snug">{copy.sameVolume}</figcaption>
          </figure>
          <p className="mb-7 text-center text-[13px] font-semibold leading-tight text-lime">{copy.sameKcal}</p>
          <figure>
            <NutHandful className="mx-auto h-24 w-full" />
            <figcaption className="mt-2 text-center text-[15px] font-semibold leading-snug">{copy.sameDense}</figcaption>
          </figure>
        </div>
      </section>

      <section className="mt-10">
        <p className="text-[13px] tracking-[0.12em] text-muted">{goalLabel(guide, plan.goal)}</p>
        <p className="mt-3 text-[16px] leading-snug">{aimCopy}</p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {aimFoods.map((food) => (
            <li key={food} className="rounded-full bg-surface px-3 py-2 text-[14px]">
              {food}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="text-[22px] font-semibold">{copy.plateTitle}</h2>
        <p className="mt-2 text-[15px] text-muted">{copy.plateLead}</p>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <div className="col-span-2 flex h-16 items-center justify-center rounded-[14px] bg-elevated text-[14px]">{copy.loseList.split("|")[0]}</div>
          <div className="flex h-16 items-center justify-center rounded-[14px] bg-surface text-[14px]">{copy.keepList.split("|")[0]}</div>
          <div className="flex h-16 items-center justify-center rounded-[14px] bg-surface text-[14px]">{copy.keepList.split("|")[2]}</div>
        </div>
      </section>

      <section className="mt-10 rounded-[20px] bg-surface p-5">
        <h2 className="text-[22px] font-semibold">{copy.howTitle}</h2>
        <div className="mt-4 flex h-3 overflow-hidden rounded-full">
          <span className="bg-line" style={{ width: `${restingShare}%` }} />
          <span className="bg-lime" style={{ width: `${100 - restingShare}%` }} />
        </div>
        <p className="mt-2 text-[13px] text-muted">
          {copy.restingPart} {format(copy.kcalDay, { count: plan.bmr })} · {copy.movePart}{" "}
          {format(copy.kcalDay, { count: Math.max(0, plan.maintenance - plan.bmr) })}
        </p>
        <dl className="mt-4 space-y-2 text-[15px]">
          <Row label={copy.age} value={String(profile.age ?? "")} />
          <Row label={copy.heightCm} value={String(profile.heightCm ?? "")} />
          <Row label={copy.weightKg} value={String(profile.weightKg ?? "")} />
          <Row label={copy.activity} value={activity} />
          <Row label={guide.goalLabel} value={goalLabel(guide, plan.goal)} />
          <Row label={copy.bmiLabel} value={String(plan.bmi)} />
        </dl>
        <p className="mt-4 text-[13px] leading-snug text-muted">{copy.bmiOnly}</p>
        <p className="mt-2 text-[13px] leading-snug text-muted">{copy.energyNote}</p>
      </section>
    </main>
  );
}

function FruitBowl({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 128 96" className={className} aria-hidden="true">
      <path d="M18 58h92c-3 22-22 30-46 30S21 80 18 58z" fill="var(--color-elevated)" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" />
      <circle cx="44" cy="52" r="14" fill="currentColor" />
      <circle cx="66" cy="46" r="16" fill="currentColor" opacity="0.82" />
      <circle cx="86" cy="54" r="11" fill="var(--color-warn)" />
    </svg>
  );
}

function NutHandful({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 128 96" className={className} aria-hidden="true">
      <ellipse cx="54" cy="46" rx="6" ry="9" fill="var(--color-window)" transform="rotate(-28 54 46)" />
      <ellipse cx="68" cy="42" rx="5.5" ry="8" fill="var(--color-eat)" transform="rotate(22 68 42)" />
      <ellipse cx="62" cy="56" rx="6" ry="8" fill="var(--color-window)" transform="rotate(8 62 56)" />
      <ellipse cx="76" cy="54" rx="5" ry="7.5" fill="var(--color-eat)" opacity="0.85" transform="rotate(34 76 54)" />
      <ellipse cx="48" cy="56" rx="5" ry="7" fill="var(--color-window)" opacity="0.8" transform="rotate(-12 48 56)" />
    </svg>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-muted">{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function activityName(copy: LifeCopy, activity: ActivityLevel): string {
  if (activity === "sedentary") return copy.actSit;
  if (activity === "light") return copy.actLight;
  if (activity === "moderate") return copy.actModerate;
  if (activity === "very") return copy.actVery;
  return copy.actExtreme;
}
