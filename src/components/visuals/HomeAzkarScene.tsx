import Link from "next/link";
import { azkarHomeSnippet, type AzkarItem } from "@/data/azkar";

const VEIL = [
  "linear-gradient(120deg, rgba(216, 255, 90, 0.05) 0%, transparent 38%)",
  "linear-gradient(90deg, #09090b 0%, rgba(9,9,11,0.98) 28%, rgba(9,9,11,0.7) 48%, rgba(9,9,11,0.28) 72%)",
].join(", ");

const MASK = "linear-gradient(90deg, transparent 0%, #000 18%, #000 100%)";

export function HomeAzkarScene({
  item,
  href,
  label,
  kind,
  when,
}: {
  item: AzkarItem;
  href: string;
  label: string;
  kind: string;
  when: string;
}) {
  const snippet = azkarHomeSnippet(item);
  return (
    <div className="absolute inset-0">
      <div className="pointer-events-none absolute inset-0" style={{ backgroundImage: VEIL }} />
      <div
        className="absolute bottom-3 end-3 top-3 z-[1] w-[48%] max-w-[240px]"
        style={{ maskImage: MASK, WebkitMaskImage: MASK }}
      >
        <Link
          href={href}
          aria-label={label}
          className="flex h-full flex-col items-end justify-start px-1 pt-1 text-right"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-lime">{kind}</p>
          <p
            dir="rtl"
            lang="ar"
            className="mt-2 max-w-full whitespace-pre-line text-[19px] font-semibold leading-[1.55] text-ink/90 sm:text-[21px]"
          >
            {snippet.arabic}
          </p>
          <p dir="rtl" lang="ur" className="mt-2 max-w-full text-[12px] leading-snug text-ink/65">
            {snippet.urdu}
          </p>
          <p className="mt-2 text-[10px] font-medium tracking-[0.04em] text-lime/70">{when}</p>
        </Link>
      </div>
    </div>
  );
}
