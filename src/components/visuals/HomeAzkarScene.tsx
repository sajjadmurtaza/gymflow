import Link from "next/link";
import { azkarHomeSnippet, type AzkarItem } from "@/data/azkar";

const VEIL = "linear-gradient(90deg, #09090b 0%, rgba(9,9,11,0.94) 40%, rgba(9,9,11,0) 62%)";
const NASKH = "font-[family-name:var(--font-naskh)] font-normal";

export function HomeAzkarScene({
  item,
  href,
  label,
  kind,
  when,
  hadithAr,
  hadith,
  source,
}: {
  item: AzkarItem;
  href: string;
  label: string;
  kind: string;
  when: string;
  hadithAr: string;
  hadith: string;
  source: string;
}) {
  const snippet = azkarHomeSnippet(item);
  return (
    <div className="absolute inset-0">
      <div className="pointer-events-none absolute inset-0" style={{ backgroundImage: VEIL }} />
      <div className="absolute bottom-3 end-3 top-3 z-[1] flex w-[48%] max-w-[230px] flex-col items-end justify-between text-right">
        <Link href={href} aria-label={label} className="flex flex-col items-end">
          <p className="rounded-full border border-lime/35 px-2 py-[2px] text-[9px] font-medium uppercase tracking-[0.18em] text-lime">
            {kind}
          </p>
          <p
            dir="rtl"
            lang="ar"
            className={`mt-2 max-w-full whitespace-pre-line text-[13px] leading-[1.7] text-ink/80 ${NASKH}`}
          >
            {snippet.arabic}
          </p>
          <p dir="rtl" lang="ur" className={`mt-1 max-w-full text-[10px] leading-snug text-ink/65 ${NASKH}`}>
            {snippet.urdu}
          </p>
          <p className="mt-1 text-[9px] tracking-[0.04em] text-muted">{when}</p>
        </Link>
        <div className="max-w-full border-e border-lime/40 pe-2.5">
          <p dir="rtl" lang="ar" className={`text-[12px] leading-snug text-ink/75 ${NASKH}`}>
            {hadithAr}
          </p>
          <p className="mt-1 text-[10px] leading-snug text-ink/65">{hadith}</p>
          <p className="mt-0.5 text-[9px] tracking-[0.06em] text-muted">{source}</p>
        </div>
      </div>
    </div>
  );
}
