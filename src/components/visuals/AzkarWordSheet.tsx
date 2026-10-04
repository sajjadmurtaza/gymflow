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

export function AzkarWordSheet({
  words,
  fullUrduLabel,
  romanLabel,
  englishLabel,
  fullUrdu,
  romanFull,
  english,
}: {
  words: AzkarWordCell[];
  fullUrduLabel: string;
  romanLabel: string;
  englishLabel: string;
  fullUrdu: string;
  romanFull: string;
  english?: string;
}) {
  return (
    <div className="mt-4 overflow-hidden rounded-[22px] border border-[#d5c9b0] bg-[#fff8eb] shadow-[inset_0_1px_0_rgba(255,255,255,0.55)]">
      {/* dir=rtl grid keeps phrase order when wrapping — never reverse with flex tricks */}
      <div
        dir="rtl"
        className="grid [grid-template-columns:repeat(auto-fill,minmax(min(100%,10.75rem),1fr))]"
      >
        {words.map((word, index) => (
          <div
            key={index}
            className="border-b border-e border-[#e0d4bc] px-3.5 py-4 text-center sm:px-4 sm:py-5"
          >
            <p lang="ar" className="text-[26px] font-semibold leading-[1.75] sm:text-[29px]">
              <Parts parts={word.parts} kind="ar" />
            </p>
            <p
              dir="ltr"
              lang="en"
              className="mt-2.5 text-[11px] font-bold uppercase leading-snug tracking-[0.04em] sm:text-[12px]"
            >
              <Parts parts={word.parts} kind="rom" />
            </p>
            <p lang="ur" className="mt-2 text-[15px] font-medium leading-snug sm:text-[16px]">
              <Parts parts={word.parts} kind="ur" />
            </p>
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

        <div dir="ltr" className="mt-4 border-t border-[#c5d8ec] pt-3.5 text-left">
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#5c6b7a]">{romanLabel}</p>
          <p lang="en" className="mt-1.5 text-[15px] leading-relaxed text-[#2a3340]">
            {romanFull}
          </p>
        </div>

        {english ? (
          <div dir="ltr" className="mt-3 border-t border-[#c5d8ec] pt-3 text-left">
            <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#5c6b7a]">{englishLabel}</p>
            <p lang="en" className="mt-1 text-[13px] leading-relaxed text-[#6a6154]">
              {english}
            </p>
          </div>
        ) : null}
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
