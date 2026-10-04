import type { ReactNode } from "react";
import type { AzkarPart, AzkarTone, AzkarWordCell } from "@/data/azkar-words";

/** Restrained semantic palette on cream paper. */
const TONE: Record<AzkarTone, string> = {
  0: "text-[#14110e]",
  1: "text-[#1677d2]",
  2: "text-[#d92d6b]",
  3: "text-[#0e7a62]",
  4: "text-[#6b3fa0]",
  5: "text-[#b78a36]",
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
    <div className="mt-4 overflow-hidden rounded-[22px] border border-[#d5c9b0] bg-[#fff8eb] shadow-[inset_0_1px_0_rgba(255,255,255,0.55)]">
      {/* Each row stretches its cells to full width. dir=rtl keeps Arabic order. */}
      <div dir="rtl">
        {rows.map((row, rowIndex) => (
          <div key={rowIndex} className="flex">
            {row.map((word, index) => (
              <div
                key={`${rowIndex}-${index}`}
                className="min-w-0 flex-1 border-b border-e border-[#e0d4bc] px-3 py-4 text-center sm:px-4 sm:py-5"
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

      <div className="border-t-[3px] border-[#1677d2] bg-[#eef5fb] px-4 py-5 sm:px-5">
        <div dir="rtl" className="text-right">
          <p className="text-[13px] font-bold text-[#1677d2]">{fullUrduLabel}</p>
          <p lang="ur" className="mt-2 text-[19px] font-medium leading-[1.85] text-[#14110e] sm:text-[20px]">
            {fullUrdu}
          </p>
        </div>

        <div dir="ltr" className="mt-4 border-t border-[#c5d8ec] pt-3 text-left">
          <details className="group">
            <summary className="cursor-pointer list-none text-[13px] font-semibold text-[#3d4d5c] marker:content-none [&::-webkit-details-marker]:hidden">
              <span className="inline-flex items-center gap-2">
                <span aria-hidden className="text-[11px] text-[#5c6b7a] group-open:rotate-90">
                  ›
                </span>
                {moreLabel}
              </span>
            </summary>
            <div className="mt-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#5c6b7a]">{romanLabel}</p>
              <p lang="en" className="mt-1.5 text-[15px] leading-relaxed text-[#2a3340]">
                {romanFull}
              </p>
            </div>
            {english ? (
              <div className="mt-3 border-t border-[#c5d8ec] pt-3">
                <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#5c6b7a]">{englishLabel}</p>
                <p lang="en" className="mt-1 text-[13px] leading-relaxed text-[#6a6154]">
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
  quran: "bg-[#0e7a62] text-white",
  sahih: "bg-[#147a4a] text-white",
  hasan: "bg-[#0f766e] text-white",
  athar: "bg-[#b78a36] text-[#14110e]",
  general: "bg-[#6b7280] text-white",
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
