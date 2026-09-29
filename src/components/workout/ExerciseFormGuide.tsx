"use client";

import { useState } from "react";
import Image from "next/image";
import type { Exercise } from "@/types";

/** Photo strips. The two reviewed guides keep their own files. Every other exercise uses its photo in public/exercise-guides. */
export function howToGuide(exercise: Exercise): NonNullable<Exercise["formGuide"]> {
  const cues = exercise.formCues ?? [];
  const positions = exercise.formGuide?.positions?.length
    ? exercise.formGuide.positions
    : cues.slice(0, 3).map((callout, index) => ({
        key: String(index),
        label: callout.split(" ").slice(0, 3).join(" "),
        callout,
      }));
  return {
    ...exercise.formGuide,
    overviewImage: exercise.formGuide?.overviewImage ?? `/exercise-guides/${exercise.id.replaceAll("_", "-")}/overview.webp`,
    positions: positions.length ? positions : [{ key: "move", label: "Move", callout: "" }],
    checks: (exercise.formGuide?.checks ?? cues).slice(0, 3),
  };
}

/** One composite of the repetition. The equipment photo is a different picture. */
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
  const [broken, setBroken] = useState(false);
  const overview = broken ? undefined : guide.overviewImage ?? guide.overview;
  const cues = (guide.checks ?? []).slice(0, 3);
  return (
    <section className="mt-3">
      {overview ? (
        <button type="button" className="block w-full overflow-hidden rounded-[20px] bg-surface text-left" onClick={() => setOpen(true)}>
          <span className="relative block aspect-[2/1] w-full">
            <Image src={overview} alt="" fill unoptimized className="object-contain" sizes="100vw" onError={() => setBroken(true)} />
          </span>
          <span className="block px-3 py-2 text-[12px] text-muted">{enlargeLabel}</span>
        </button>
      ) : (
        <p className="text-[15px] text-muted">
          {guide.positions.map((position, index) => `${index + 1} ${position.label}`).join(" → ")}
        </p>
      )}
      {cues.length > 0 ? (
        <p className="mt-3 text-[15px]">
          <span className="text-muted">{cuesLabel}. </span>
          {cues.join(" · ")}
        </p>
      ) : null}
      {open && overview ? (
        <button type="button" className="fixed inset-0 z-50 bg-black/90 p-4" onClick={() => setOpen(false)}>
          <span className="relative block h-full w-full">
            <Image src={overview} alt="" fill unoptimized className="object-contain" sizes="100vw" />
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
