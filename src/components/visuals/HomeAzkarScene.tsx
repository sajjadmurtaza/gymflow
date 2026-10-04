import Link from "next/link";
import { azkarHomeSnippet, type AzkarItem } from "@/data/azkar";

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
    <Link
      href={href}
      aria-label={label}
      className="flex min-w-0 flex-col items-end gap-1.5 border-t border-ink/15 pt-3 text-right md:max-w-[240px] md:shrink-0 md:border-t-0 md:pt-0"
    >
      <p className="rounded-full border border-lime/35 px-2 py-[2px] text-[9px] font-medium uppercase tracking-[0.18em] text-lime">
        {kind}
      </p>
      <p dir="rtl" lang="ar" className={`max-w-full whitespace-pre-line text-[15px] leading-[1.75] text-ink/85 ${NASKH}`}>
        {snippet.arabic}
      </p>
      <p dir="rtl" lang="ur" className={`max-w-full text-[12px] leading-snug text-ink/65 ${NASKH}`}>
        {snippet.urdu}
      </p>
      <p className="max-w-full text-[11px] leading-snug text-muted">{when}</p>
      <div className="mt-1 w-full max-w-full border-e border-lime/40 pe-2.5">
        <p dir="rtl" lang="ar" className={`text-[13px] leading-snug text-ink/80 ${NASKH}`}>
          {hadithAr}
        </p>
        <p className="mt-1 text-[11px] leading-snug text-ink/65">{hadith}</p>
        <p className="mt-0.5 text-[10px] tracking-[0.04em] text-muted">{source}</p>
      </div>
    </Link>
  );
}
