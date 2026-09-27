"use client";

import { lifeCopy } from "@/i18n/lifestyle";
import { useCopy } from "@/i18n/client";
import type { ActivityLevel } from "@/types";

const LEVELS: ActivityLevel[] = ["sedentary", "light", "moderate", "very", "extreme"];

export type BodyDraft = {
  age: string;
  sex: "woman" | "man" | null;
  heightCm: string;
  weightKg: string;
  activity: ActivityLevel | null;
};

export function BodyForm({
  draft,
  onChange,
}: {
  draft: BodyDraft;
  onChange: (next: BodyDraft) => void;
}) {
  const { flow, locale } = useCopy();
  const copy = lifeCopy(locale);
  const activityLabel: Record<ActivityLevel, string> = {
    sedentary: copy.actSit,
    light: copy.actLight,
    moderate: copy.actModerate,
    very: copy.actVery,
    extreme: copy.actExtreme,
  };

  return (
    <section className="mt-6">
      <p className="text-[13px] text-muted">{copy.bodyTitle}</p>
      <label className="mt-3 block text-[13px] text-muted">
        {copy.age}
        <input
          inputMode="numeric"
          value={draft.age}
          onChange={(event) => onChange({ ...draft, age: event.target.value })}
          className="mt-2 h-14 w-full rounded-[14px] bg-surface px-4 text-[17px] text-ink outline-none"
        />
      </label>
      <p className="mt-4 text-[13px] text-muted">{copy.sex}</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {(["woman", "man"] as const).map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => onChange({ ...draft, sex: option })}
            className={`h-12 rounded-[14px] text-[15px] font-semibold ${draft.sex === option ? "bg-lime text-graphite" : "bg-surface text-ink"}`}
          >
            {option === "woman" ? flow.feelWoman : flow.feelMan}
          </button>
        ))}
      </div>
      <label className="mt-4 block text-[13px] text-muted">
        {copy.heightCm}
        <input
          inputMode="decimal"
          value={draft.heightCm}
          onChange={(event) => onChange({ ...draft, heightCm: event.target.value })}
          className="mt-2 h-14 w-full rounded-[14px] bg-surface px-4 text-[17px] text-ink outline-none"
        />
      </label>
      <label className="mt-4 block text-[13px] text-muted">
        {copy.weightKg}
        <input
          inputMode="decimal"
          value={draft.weightKg}
          onChange={(event) => onChange({ ...draft, weightKg: event.target.value })}
          className="mt-2 h-14 w-full rounded-[14px] bg-surface px-4 text-[17px] text-ink outline-none"
        />
      </label>
      <p className="mt-4 text-[13px] text-muted">{copy.activity}</p>
      <div className="mt-3 grid grid-cols-1 gap-2">
        {LEVELS.map((level) => (
          <button
            key={level}
            type="button"
            onClick={() => onChange({ ...draft, activity: level })}
            className={`h-12 rounded-[14px] px-3 text-left text-[15px] font-semibold ${
              draft.activity === level ? "bg-lime text-graphite" : "bg-surface text-ink"
            }`}
          >
            {activityLabel[level]}
          </button>
        ))}
      </div>
    </section>
  );
}
