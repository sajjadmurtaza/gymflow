"use client";

import { useCallback, useEffect, useRef, useState, type MutableRefObject, type PointerEvent as ReactPointerEvent } from "react";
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

/** One composite photo. The workout page shows a short preview. A tap opens one panel at a time. */
export function ExerciseFormGuide({
  guide,
  cuesLabel,
  enlargeLabel,
  closeLabel,
  previousLabel,
  nextLabel,
}: {
  guide: NonNullable<Exercise["formGuide"]>;
  cuesLabel: string;
  enlargeLabel: string;
  closeLabel: string;
  previousLabel: string;
  nextLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const [broken, setBroken] = useState(false);
  const [part, setPart] = useState(0);
  const [nudge, setNudge] = useState(0);
  const frames = Math.max(1, guide.frames ?? guide.positions.length);
  const overview = broken ? undefined : guide.overviewImage ?? guide.overview;
  const cues = (guide.checks ?? []).slice(0, 3);
  const labeled = guide.positions.length === frames;
  const step = labeled ? guide.positions[part] : undefined;
  const swipedRef = useRef(false);
  const dragRef = useRef<{ x: number; y: number } | null>(null);
  const bumpTimer = useRef<number | null>(null);

  const move = useCallback((direction: -1 | 1) => {
    if ((direction < 0 && part === 0) || (direction > 0 && part === frames - 1)) {
      setNudge(direction * 14);
      if (bumpTimer.current) window.clearTimeout(bumpTimer.current);
      bumpTimer.current = window.setTimeout(() => setNudge(0), 150);
      return;
    }
    setNudge(0);
    setPart(part + direction);
  }, [frames, part]);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      const target = event.target;
      if (target instanceof HTMLElement && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
      if (event.key === "ArrowRight") {
        event.preventDefault();
        move(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        move(-1);
      } else if (event.key === "Escape") {
        setOpen(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, move]);

  return (
    <section className="mt-3">
      {overview ? (
        <button
          type="button"
          className="mx-auto block w-full max-w-[440px] overflow-hidden rounded-[20px] bg-surface text-left"
          onClick={() => {
            setPart(0);
            setNudge(0);
            setOpen(true);
          }}
        >
          <span className="relative mx-auto block h-[200px] w-full">
            <Image src={overview} alt="" fill unoptimized loading="eager" className="object-contain" sizes="440px" onError={() => setBroken(true)} />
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
        <div className="fixed inset-0 z-[80] flex flex-col bg-black text-white" role="dialog" aria-modal="true" aria-label={enlargeLabel}>
          <div className="flex items-center justify-between px-4 pt-[max(1rem,env(safe-area-inset-top))]">
            <button type="button" className="text-[15px] font-semibold" onClick={() => setOpen(false)}>
              {closeLabel}
            </button>
            <p className="tabular-nums text-[15px] text-white/80">
              {part + 1} / {frames}
            </p>
          </div>
          <div className="flex min-h-0 flex-1 flex-col items-center justify-center px-4">
            <StripPart
              src={overview}
              index={part}
              frames={frames}
              nudge={nudge}
              previousLabel={previousLabel}
              nextLabel={nextLabel}
              atStart={part === 0}
              atEnd={part === frames - 1}
              onMove={move}
              swipedRef={swipedRef}
              dragRef={dragRef}
            />
            {step ? (
              <div className="mt-4 max-w-[28rem] text-center">
                <p className="text-[17px] font-semibold">
                  {part + 1}. {step.label}
                </p>
                {step.callout ? <p className="mt-1 text-[15px] text-white/75">{step.callout}</p> : null}
              </div>
            ) : null}
            <div className="mt-4 flex justify-center gap-2">
              {Array.from({ length: frames }, (_, index) => (
                <button
                  key={index}
                  type="button"
                  aria-label={`${index + 1}`}
                  className={`h-2 w-2 rounded-full ${index === part ? "bg-lime" : "bg-white/35"}`}
                  onClick={() => {
                    setNudge(0);
                    setPart(index);
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}

/** One equal column of the same file, shifted behind a clipping window. */
function StripPart({
  src,
  index,
  frames,
  nudge,
  previousLabel,
  nextLabel,
  atStart,
  atEnd,
  onMove,
  swipedRef,
  dragRef,
}: {
  src: string;
  index: number;
  frames: number;
  nudge: number;
  previousLabel: string;
  nextLabel: string;
  atStart: boolean;
  atEnd: boolean;
  onMove: (direction: -1 | 1) => void;
  swipedRef: MutableRefObject<boolean>;
  dragRef: MutableRefObject<{ x: number; y: number } | null>;
}) {
  const [aspect, setAspect] = useState<number | null>(null);
  useEffect(() => {
    const image = new window.Image();
    image.onload = () => {
      if (image.naturalWidth > 0 && image.naturalHeight > 0) {
        setAspect(image.naturalWidth / frames / image.naturalHeight);
      }
    };
    image.src = src;
  }, [src, frames]);

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    dragRef.current = { x: event.clientX, y: event.clientY };
  }

  function onPointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    if (!dragRef.current) return;
    const dx = event.clientX - dragRef.current.x;
    const dy = event.clientY - dragRef.current.y;
    dragRef.current = null;
    if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) {
      if (event.target instanceof HTMLElement && event.target.tagName === "BUTTON") swipedRef.current = true;
      onMove(dx < 0 ? 1 : -1);
    }
  }

  function onStep(direction: -1 | 1) {
    if (swipedRef.current) {
      swipedRef.current = false;
      return;
    }
    onMove(direction);
  }

  return (
    <div
      className="relative w-full max-w-[440px] overflow-hidden rounded-[18px] bg-black"
      style={aspect ? { aspectRatio: String(aspect), height: `min(58dvh, calc(100vw / ${aspect}))` } : { height: "58dvh" }}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
    >
      <Image
        src={src}
        alt=""
        unoptimized
        width={frames * 100}
        height={100}
        className="absolute top-0 h-full max-w-none"
        style={{
          width: `${frames * 100}%`,
          height: "100%",
          transform: `translateX(calc(${nudge}px - ${(index * 100) / frames}%))`,
          transition: "transform 260ms ease",
        }}
      />
      <span className={`pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[32px] leading-none ${atStart ? "text-white/30" : "text-white/85"}`}>‹</span>
      <span className={`pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[32px] leading-none ${atEnd ? "text-white/30" : "text-white/85"}`}>›</span>
      <button type="button" className="absolute inset-y-0 left-0 w-[35%] border-0 bg-transparent" aria-label={previousLabel} onClick={() => onStep(-1)} />
      <button type="button" className="absolute inset-y-0 right-0 w-[35%] border-0 bg-transparent" aria-label={nextLabel} onClick={() => onStep(1)} />
    </div>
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
