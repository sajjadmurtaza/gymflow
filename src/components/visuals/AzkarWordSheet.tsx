import type { AzkarPart, AzkarTone, AzkarWordCell } from "@/data/azkar-words";

/** Restrained semantic palette on cream paper (black / blue / rose / emerald / purple / amber). */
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
          {kind === "ar" ? part.ar : kind === "rom" ? part.rom : part.ur}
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
    <div className="mt-4 overflow-hidden rounded-[18px] border border-[#cfc4ae] bg-[#fff8eb]">
      {/* dir=rtl grid keeps Arabic phrase order when wrapping */}
      <div
        dir="rtl"
        className="grid [grid-template-columns:repeat(auto-fill,minmax(7.5rem,1fr))]"
      >
        {words.map((word, index) => (
          <div
            key={index}
            className="border-b border-e border-[#ddd2bc] px-3 py-3.5 text-center"
          >
            <p lang="ar" className="text-[24px] font-semibold leading-[1.75]">
              <Parts parts={word.parts} kind="ar" />
            </p>
            <p dir="ltr" lang="en" className="mt-2 text-[12px] font-semibold leading-snug tracking-[0.02em]">
              <Parts parts={word.parts} kind="rom" />
            </p>
            <p lang="ur" className="mt-2 text-[15px] font-medium leading-snug">
              <Parts parts={word.parts} kind="ur" />
            </p>
          </div>
        ))}
      </div>

      <div className="border-t-[3px] border-[#1677d2] bg-[#eef5fb] px-4 py-4">
        <div dir="rtl">
          <p className="text-[12px] font-bold tracking-[0.06em] text-[#1677d2]">{fullUrduLabel}</p>
          <p lang="ur" className="mt-2 text-[17px] font-medium leading-relaxed text-[#14110e]">
            {fullUrdu}
          </p>
        </div>
        <div dir="ltr" className="mt-3 border-t border-[#c5d8ec] pt-3 text-left">
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#5c6b7a]">{romanLabel}</p>
          <p lang="en" className="mt-1 text-[14px] leading-relaxed text-[#2a3340]">
            {romanFull}
          </p>
        </div>
        {english ? (
          <div dir="ltr" className="mt-3 border-t border-[#c5d8ec] pt-3 text-left">
            <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#5c6b7a]">{englishLabel}</p>
            <p lang="en" className="mt-1 text-[13px] leading-relaxed text-[#5c5346]">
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
    <span className={`inline-flex rounded-[8px] px-2 py-0.5 text-[11px] font-bold tracking-[0.04em] ${BADGE[authenticity]}`}>
      {label}
    </span>
  );
}
