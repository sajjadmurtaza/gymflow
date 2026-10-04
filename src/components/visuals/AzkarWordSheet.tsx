import type { ReactNode } from "react";
import type { AzkarPart, AzkarTone, AzkarWordCell } from "@/data/azkar-words";

/** Phrase colors on the app's dark tokens, not cream paper. */
const TONE: Record<AzkarTone, string> = {
  0: "text-ink",
  1: "text-lime",
  2: "text-muscle-soft",
  3: "text-ok",
  4: "text-warn",
  5: "text-muted",
};

function Parts({ parts, kind }: { parts: AzkarPart[]; kind: "ar" | "rom" | "ur" }) {
  return (
    <>
      {parts.map((part, index) => (
        <span key={`${kind}-${index}`} className={TONE[part.tone]}>
          {kind === "ar" ? part.ar : kind === "rom" ? part.rom.toUpperCase() : part.ur}
          {index < parts.length - 1 && kind === "rom" ? " " : null}
        </span>
      ))}
    </>
  );
}

function chunkLength(word: AzkarWordCell): number {
  return word.parts.reduce((sum, part) => sum + part.ar.length + part.ur.length, 0);
}

function sameFamily(words: AzkarWordCell[]): boolean {
  if (words.length < 2) return false;
  const first = words[0].parts.map((part) => part.ar).join("");
  return words.every((word) => word.parts.map((part) => part.ar).join("") === first);
}

/**
 * Choose a column count that fills the card, then slice into rows.
 * The last row keeps its own cell count so leftover phrases stretch full width
 * (5 phrases → 3 + 2, not 3 + 2 sitting in a 3-column hole).
 */
function packRows(words: AzkarWordCell[]): AzkarWordCell[][] {
  const count = words.length;
  if (count <= 1) return [words];

  const long = words.filter((word) => chunkLength(word) > 36).length;
  let columns = 3;
  if (sameFamily(words)) columns = count;
  else if (count === 2) columns = 2;
  else if (count === 3) columns = 3;
  else if (count === 4) columns = 2;
  else if (count >= 6 && long >= 4) columns = 2;

  const rows: AzkarWordCell[][] = [];
  for (let i = 0; i < count; i += columns) {
    rows.push(words.slice(i, i + columns));
  }
  return rows;
}

export function AzkarWordSheet({
  words,
  fullUrduLabel,
  romanLabel,
  englishLabel,
  moreLabel,
  fullUrdu,
  romanFull,
  english,
}: {
  words: AzkarWordCell[];
  fullUrduLabel: string;
  romanLabel: string;
  englishLabel: string;
  moreLabel: string;
  fullUrdu: string;
  romanFull: string;
  english?: string;
}) {
  const rows = packRows(words);

  return (
    <div className="mt-4 overflow-hidden rounded-[20px] border border-line bg-graphite">
      {/* Each row stretches its cells to full width. dir=rtl keeps Arabic order. */}
      <div dir="rtl">
        {rows.map((row, rowIndex) => (
          <div key={rowIndex} className="flex">
            {row.map((word, index) => (
              <div
                key={`${rowIndex}-${index}`}
                className="min-w-0 flex-1 border-b border-e border-line px-3 py-4 text-center sm:px-4 sm:py-5"
              >
                <p lang="ar" className="text-[24px] font-semibold leading-[1.7] sm:text-[28px]">
                  <Parts parts={word.parts} kind="ar" />
                </p>
                <p
                  dir="ltr"
                  lang="en"
                  className="mt-2.5 break-words text-[11px] font-bold uppercase leading-snug tracking-[0.03em] sm:text-[12px]"
                >
                  <Parts parts={word.parts} kind="rom" />
                </p>
                <p lang="ur" className="mt-2 text-[15px] font-medium leading-snug sm:text-[16px]">
                  <Parts parts={word.parts} kind="ur" />
                </p>
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="border-t border-line bg-elevated px-4 py-5 sm:px-5">
        <div dir="rtl" className="text-right">
          <p className="text-[13px] font-bold text-lime">{fullUrduLabel}</p>
          <p lang="ur" className="mt-2 text-[19px] font-medium leading-[1.85] text-ink sm:text-[20px]">
            {fullUrdu}
          </p>
        </div>

        <div dir="ltr" className="mt-4 border-t border-line pt-3 text-left">
          <details className="group">
            <summary className="cursor-pointer list-none text-[13px] font-semibold text-muted marker:content-none [&::-webkit-details-marker]:hidden">
              <span className="inline-flex items-center gap-2">
                <span aria-hidden className="text-[11px] text-muted group-open:rotate-90">
                  ›
                </span>
                {moreLabel}
              </span>
            </summary>
            <div className="mt-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted">{romanLabel}</p>
              <p lang="en" className="mt-1.5 text-[15px] leading-relaxed text-ink">
                {romanFull}
              </p>
            </div>
            {english ? (
              <div className="mt-3 border-t border-line pt-3">
                <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted">{englishLabel}</p>
                <p lang="en" className="mt-1 text-[13px] leading-relaxed text-muted">
                  {english}
                </p>
              </div>
            ) : null}
          </details>
        </div>
      </div>
    </div>
  );
}

const BADGE: Record<string, string> = {
  quran: "bg-ok/15 text-ok",
  sahih: "bg-lime/15 text-lime",
  hasan: "bg-ok/15 text-ok",
  athar: "bg-warn/15 text-warn",
  general: "bg-elevated text-muted",
};

export function AzkarAuthBadge({
  authenticity,
  label,
}: {
  authenticity: keyof typeof BADGE;
  label: string;
}) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold tracking-[0.03em] ${BADGE[authenticity]}`}
    >
      {label}
    </span>
  );
}

export function AzkarMetaChip({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex rounded-full bg-elevated px-2.5 py-1 text-[11px] font-semibold text-ink">
      {children}
    </span>
  );
}
