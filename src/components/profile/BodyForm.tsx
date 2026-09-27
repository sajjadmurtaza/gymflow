"use client";

import { choiceClass } from "@/components/ui/chrome";
import { lifeCopy } from "@/i18n/lifestyle";
import { useCopy } from "@/i18n/client";
import { wholeMeasure } from "@/services/energy";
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
  hideSex = false,
  showActivityNote = true,
}: {
  draft: BodyDraft;
  onChange: (next: BodyDraft) => void;
  hideSex?: boolean;
  showActivityNote?: boolean;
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
          onChange={(event) => {
            const next = wholeMeasure(event.target.value, 15, 70);
            if (next === null) return;
            onChange({ ...draft, age: next });
          }}
          className="mt-2 h-14 w-full rounded-[14px] bg-surface px-4 text-[17px] text-ink outline-none"
        />
      </label>
      {hideSex ? null : (
        <>
          <p className="mt-4 text-[13px] text-muted">{copy.sex}</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {(["woman", "man"] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => onChange({ ...draft, sex: option })}
                className={`h-12 rounded-[14px] text-[15px] font-semibold ${choiceClass(draft.sex === option)}`}
              >
                {option === "woman" ? flow.feelWoman : flow.feelMan}
              </button>
            ))}
          </div>
        </>
      )}
      <label className="mt-4 block text-[13px] text-muted">
        {copy.heightCm}
        <input
          inputMode="numeric"
          value={draft.heightCm}
          onChange={(event) => {
            const next = wholeMeasure(event.target.value, 120, 250);
            if (next === null) return;
            onChange({ ...draft, heightCm: next });
          }}
          className="mt-2 h-14 w-full rounded-[14px] bg-surface px-4 text-[17px] text-ink outline-none"
        />
      </label>
      <label className="mt-4 block text-[13px] text-muted">
        {copy.weightKg}
        <input
          inputMode="numeric"
          value={draft.weightKg}
          onChange={(event) => {
            const next = wholeMeasure(event.target.value, 40, 150);
            if (next === null) return;
            onChange({ ...draft, weightKg: next });
          }}
          className="mt-2 h-14 w-full rounded-[14px] bg-surface px-4 text-[17px] text-ink outline-none"
        />
      </label>
      <p className="mt-4 text-[13px] text-muted">{copy.activity}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {LEVELS.map((level) => (
          <button
            key={level}
            type="button"
            onClick={() => onChange({ ...draft, activity: level })}
            className={`h-11 rounded-full px-3 text-[13px] font-semibold ${choiceClass(draft.activity === level)}`}
          >
            {activityLabel[level]}
          </button>
        ))}
      </div>
      {draft.activity && showActivityNote ? (
        <p className="mt-3 text-[14px] text-ink">
          {
            {
              sedentary: copy.actStepSit,
              light: copy.actStepLight,
              moderate: copy.actStepModerate,
              very: copy.actStepVery,
              extreme: copy.actStepExtreme,
            }[draft.activity]
          }
        </p>
      ) : null}
    </section>
  );
}
