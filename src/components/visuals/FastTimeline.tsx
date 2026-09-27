"use client";

import { timelineMarker } from "@/services/lifestyle";

export function FastTimeline({
  startedAt,
  fastShare,
  now,
  locale,
  fastingLabel,
  eatingLabel,
}: {
  startedAt: number;
  fastShare: number;
  now: number;
  locale: string;
  fastingLabel: string;
  eatingLabel: string;
}) {
  const marker = timelineMarker(startedAt, now);
  const share = Math.min(1, Math.max(0, fastShare));
  const marks = [0, 0.25, 0.5, 0.75, 1].map((offset) => ({
    offset,
    label: new Date(startedAt + offset * 24 * 60 * 60 * 1000).toLocaleTimeString(locale, { hour: "numeric" }),
  }));

  return (
    <div className="w-full">
      <div className="relative h-3 overflow-hidden rounded-full bg-elevated">
        <div className="absolute inset-y-0 start-0 bg-lime" style={{ width: `${share * 100}%` }} />
        <div className="absolute inset-y-0 end-0 bg-eat" style={{ width: `${(1 - share) * 100}%` }} />
        <div className="ring-sheen pointer-events-none absolute inset-y-0 w-8 bg-white/40" />
        <span
          className="absolute top-1/2 z-10 h-4 w-4 -translate-y-1/2 rounded-full bg-ink ring-2 ring-white ltr:-translate-x-1/2 rtl:translate-x-1/2"
          style={{ insetInlineStart: `${marker * 100}%` }}
        />
      </div>
      <div className="flex justify-between text-[11px] text-muted">
        {marks.map((mark) => (
          <span key={mark.offset}>{mark.label}</span>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-[13px]">
        <span>{fastingLabel}</span>
        <span className="text-eat">{eatingLabel}</span>
      </div>
    </div>
  );
}
