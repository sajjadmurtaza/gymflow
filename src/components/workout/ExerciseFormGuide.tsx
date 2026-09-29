import Image from "next/image";
import type { Exercise } from "@/types";

/** One sequence for any lift. A reviewed composite image fills the large area when it exists. Words stay in the page. */
export function ExerciseFormGuide({
  guide,
  setup,
  movement,
  mistakes,
  setupLabel,
  movementLabel,
  mistakesLabel,
}: {
  guide: NonNullable<Exercise["formGuide"]>;
  setup: string[];
  movement: string[];
  mistakes: string[];
  setupLabel: string;
  movementLabel: string;
  mistakesLabel: string;
}) {
  const wide = guide.positions.length > 4 ? "md:grid-cols-5" : guide.positions.length === 3 ? "md:grid-cols-3" : "md:grid-cols-4";
  return (
    <section className="mt-4">
      <div className="overflow-hidden rounded-[20px] bg-surface">
        {guide.overview ? (
          <div className="relative aspect-[16/9] w-full">
            <Image src={guide.overview} alt="" fill className="object-cover" sizes="100vw" />
          </div>
        ) : null}
        <ol className={`grid grid-cols-2 gap-px bg-white/5 ${wide}`}>
          {guide.positions.map((position, index) => (
            <li key={position.key} className="bg-surface p-3">
              {position.image ? (
                <div className="relative mb-2 aspect-[3/4] w-full">
                  <Image src={position.image} alt="" fill className="rounded-[12px] object-cover" sizes="25vw" />
                </div>
              ) : (
                <p className="text-[22px] font-semibold text-lime">{index + 1}</p>
              )}
              <p className="mt-1 text-[13px] font-semibold">{position.label}</p>
              <p className="mt-1 text-[12px] leading-snug text-muted">{position.callout}</p>
            </li>
          ))}
        </ol>
        {guide.checks?.length ? (
          <ul className="space-y-1 px-3 py-3 text-[14px]">
            {guide.checks.map((line) => (
              <li key={line}>✓ {line}</li>
            ))}
          </ul>
        ) : null}
      </div>
      {setup.length ? (
        <div className="mt-4">
          <p className="text-[13px] uppercase tracking-[0.12em] text-muted">{setupLabel}</p>
          {setup.map((line) => (
            <p key={line} className="mt-1 text-[15px]">{line}</p>
          ))}
        </div>
      ) : null}
      {movement.length ? (
        <div className="mt-4">
          <p className="text-[13px] uppercase tracking-[0.12em] text-muted">{movementLabel}</p>
          {movement.map((line) => (
            <p key={line} className="mt-1 text-[15px]">{line}</p>
          ))}
        </div>
      ) : null}
      {mistakes.length ? (
        <div className="mt-4">
          <p className="text-[13px] uppercase tracking-[0.12em] text-muted">{mistakesLabel}</p>
          {mistakes.map((line) => (
            <p key={line} className="mt-1 text-[15px]">✕ {line}</p>
          ))}
        </div>
      ) : null}
    </section>
  );
}
