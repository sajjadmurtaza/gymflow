"use client";

import { useRouter } from "next/navigation";
import { AdviceArt } from "@/components/visuals/AdviceArt";
import { adviceCopy } from "@/i18n/advice";
import { exerciseName, format } from "@/i18n";
import { useCopy } from "@/i18n/client";
import { dismissAdviceId } from "@/services/storage";
import type { Recommendation } from "@/services/recommendations";

function dayLabel(locale: string, dayOfWeek: number): string {
  const monday = new Date(2026, 0, 5);
  monday.setDate(5 + dayOfWeek);
  return new Intl.DateTimeFormat(locale, { weekday: "narrow" }).format(monday);
}

export function AdviceCards({
  items,
  nextName,
  marks,
  onChange,
}: {
  items: Recommendation[];
  nextName: string;
  marks: { dayOfWeek: number; done: boolean }[];
  onChange: (dismissed: string[]) => void;
}) {
  const router = useRouter();
  const { href, locale } = useCopy();
  const copy = adviceCopy(locale);
  if (items.length === 0) return null;

  function hide(id: string) {
    void dismissAdviceId(id).then(onChange);
  }

  return (
    <div className="mt-4 space-y-3">
      {items.map((item) => {
        const visual =
          item.id === "warmup-upper"
            ? "upper"
            : item.id === "warmup-lower"
              ? "lower"
              : item.id === "first" || item.id === "sets"
                ? "stack"
                : item.id === "week"
                  ? "week"
                  : "calm";
        const minutes = "minutes" in item ? item.minutes : undefined;
        const title =
          item.id === "warmup-upper"
            ? copy.warmupUpperTitle
            : item.id === "warmup-lower"
              ? copy.warmupLowerTitle
              : item.id === "recovery"
                ? copy.recoveryTitle
                : item.id === "first"
                  ? format(copy.firstTitle, { exercise: exerciseName(locale, item.exerciseId) })
                  : item.id === "sets"
                    ? format(copy.setsTitle, { sets: item.sets, reps: item.reps })
                    : item.id === "cooldown"
                      ? copy.cooldownTitle
                      : format(copy.weekTitle, { done: item.done, planned: item.planned });
        const eyebrow =
          item.id === "warmup-upper" || item.id === "warmup-lower"
            ? copy.warmupEyebrow
            : item.id === "recovery"
              ? copy.recoveryEyebrow
              : item.id === "first" || item.id === "sets"
                ? copy.setsEyebrow
                : item.id === "cooldown"
                  ? copy.cooldownEyebrow
                  : copy.weekEyebrow;
        const body =
          item.id === "warmup-upper"
            ? copy.warmupUpperBody
            : item.id === "warmup-lower"
              ? copy.warmupLowerBody
              : item.id === "recovery"
                ? copy.recoveryBody
                : item.id === "first"
                  ? copy.firstBody
                  : item.id === "sets"
                    ? format(copy.setsBody, { sets: item.sets, reps: item.reps })
                    : item.id === "cooldown"
                      ? copy.cooldownBody
                      : item.done >= item.planned
                        ? copy.weekClear
                        : copy.weekBody;
        const why =
          item.id === "warmup-upper" || item.id === "warmup-lower"
            ? format(copy.warmupWhy, { exercise: nextName })
            : item.id === "recovery" && nextName
              ? format(copy.recoveryNext, { name: nextName })
              : "";
        const action =
          item.id === "week"
            ? () => router.push(href("/program"))
            : item.id === "first" || item.id === "sets"
              ? () => hide(item.id)
              : () => router.push(href(`/advice/${item.id}`));
        const label = item.id === "week" ? copy.viewPlan : item.id === "first" || item.id === "sets" ? copy.gotIt : copy.start;

        return (
          <section key={item.id} className="rounded-[20px] bg-surface p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-[16px] bg-elevated text-ink">
                {item.id === "week" ? (
                  <div className="flex flex-wrap justify-center gap-1 px-1">
                    {marks.map((mark) => (
                      <span key={mark.dayOfWeek} className="flex flex-col items-center gap-1">
                        <span className={`h-2 w-2 rounded-full ${mark.done ? "bg-lime" : "bg-line"}`} />
                        <span className="text-[9px] text-muted">{dayLabel(locale, mark.dayOfWeek)}</span>
                      </span>
                    ))}
                  </div>
                ) : (
                  <AdviceArt kind={visual === "week" ? "calm" : visual} />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-[12px] font-medium tracking-[0.14em] text-lime">{eyebrow}</p>
                <h3 className="mt-1 text-[18px] font-semibold leading-tight">{title}</h3>
                {minutes !== undefined && <p className="mt-1 text-[14px] text-muted">{format(copy.minutes, { count: minutes })}</p>}
              </div>
            </div>
            <p className="mt-3 text-[15px] text-muted">{body}</p>
            {why && (
              <p className="mt-2 text-[14px]">
                <span className="text-muted">{item.id === "recovery" ? "" : `${copy.why} `}</span>
                {why}
              </p>
            )}
            <button
              type="button"
              onClick={action}
              className="mt-4 flex h-11 w-full items-center justify-center rounded-[14px] bg-elevated text-[15px] font-semibold text-lime"
            >
              {label}
            </button>
          </section>
        );
      })}
    </div>
  );
}
