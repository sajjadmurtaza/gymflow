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
        <div className="absolute inset-y-0 left-0 bg-lime" style={{ width: `${share * 100}%` }} />
        <div className="absolute inset-y-0 bg-[#ffb089]" style={{ left: `${share * 100}%`, right: 0 }} />
      </div>
      <div className="relative h-4">
        <span className="absolute top-0 text-[12px] text-lime" style={{ left: `${marker * 100}%`, transform: "translateX(-50%)" }}>
          ▲
        </span>
      </div>
      <div className="flex justify-between text-[11px] text-muted">
        {marks.map((mark) => (
          <span key={mark.offset}>{mark.label}</span>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-[13px]">
        <span>{fastingLabel}</span>
        <span className="text-[#ffb089]">{eatingLabel}</span>
      </div>
    </div>
  );
}
