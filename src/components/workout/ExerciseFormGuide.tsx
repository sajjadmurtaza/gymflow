"use client";

import { useState } from "react";
import Image from "next/image";
import type { Exercise } from "@/types";

/** The fast view. A reviewed composite is the picture. Longer coaching stays collapsed. */
export function ExerciseFormGuide({
  guide,
  cuesLabel,
  enlargeLabel,
}: {
  guide: NonNullable<Exercise["formGuide"]>;
  cuesLabel: string;
  enlargeLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const reviewed = guide.status === "reviewed" && Boolean(guide.overview);
  const wide = guide.positions.length > 4 ? "md:grid-cols-5" : guide.positions.length === 3 ? "md:grid-cols-3" : "md:grid-cols-4";
  const cues = (guide.checks ?? guide.positions.map((position) => position.callout)).slice(0, 3);
  return (
    <section className="mt-3">
      <div className="overflow-hidden rounded-[20px] bg-surface">
        {reviewed && guide.overview ? (
          <button type="button" className="block w-full text-left" onClick={() => setOpen(true)}>
            <span className="relative block aspect-[16/9] w-full">
              <Image src={guide.overview} alt="" fill className="object-cover" sizes="100vw" />
            </span>
            <span className="block px-3 py-2 text-[12px] text-muted">{enlargeLabel}</span>
          </button>
        ) : (
          <ol className={`grid grid-cols-2 gap-px bg-white/5 ${wide}`}>
            {guide.positions.map((position, index) => (
              <li key={position.key} className="bg-surface px-3 py-3">
                <p className="text-[13px] font-semibold text-lime">{index + 1}</p>
                <p className="mt-1 text-[13px] font-semibold">{position.label}</p>
                <p className="mt-1 text-[12px] leading-snug text-muted">{position.callout}</p>
              </li>
            ))}
          </ol>
        )}
      </div>
      {cues.length > 0 ? (
        <p className="mt-3 text-[15px]">
          <span className="text-muted">{cuesLabel}. </span>
          {cues.join(" · ")}
        </p>
      ) : null}
      {open && guide.overview ? (
        <button type="button" className="fixed inset-0 z-50 bg-black/80 p-4" onClick={() => setOpen(false)}>
          <span className="relative block h-full w-full">
            <Image src={guide.overview} alt="" fill className="object-contain" sizes="100vw" />
          </span>
        </button>
      ) : null}
    </section>
  );
}

export function FormDetails({
  summary,
  setup,
  movement,
  mistakes,
  why,
  setupLabel,
  movementLabel,
  mistakesLabel,
}: {
  summary: string;
  setup: string[];
  movement: string[];
  mistakes: string[];
  why?: string;
  setupLabel: string;
  movementLabel: string;
  mistakesLabel: string;
}) {
  if (setup.length + movement.length + mistakes.length === 0 && !why) return null;
  return (
    <details className="mt-4 rounded-[16px] bg-surface px-4 py-3">
      <summary className="cursor-pointer text-[15px] font-semibold">{summary}</summary>
      {why ? <p className="mt-3 text-[15px] text-muted">{why}</p> : null}
      {setup.length ? (
        <div className="mt-3">
          <p className="text-[13px] uppercase tracking-[0.12em] text-muted">{setupLabel}</p>
          {setup.map((line) => (
            <p key={line} className="mt-1 text-[15px]">{line}</p>
          ))}
        </div>
      ) : null}
      {movement.length ? (
        <div className="mt-3">
          <p className="text-[13px] uppercase tracking-[0.12em] text-muted">{movementLabel}</p>
          {movement.map((line) => (
            <p key={line} className="mt-1 text-[15px]">{line}</p>
          ))}
        </div>
      ) : null}
      {mistakes.length ? (
        <div className="mt-3">
          <p className="text-[13px] uppercase tracking-[0.12em] text-muted">{mistakesLabel}</p>
          {mistakes.map((line) => (
            <p key={line} className="mt-1 text-[15px]">✕ {line}</p>
          ))}
        </div>
      ) : null}
    </details>
  );
}
