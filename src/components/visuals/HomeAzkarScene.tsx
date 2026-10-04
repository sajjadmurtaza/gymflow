import Link from "next/link";
import { azkarHomeSnippet, azkarTitle, type AzkarItem } from "@/data/azkar";

export function HomeAzkarScene({
  item,
  href,
  label,
  when,
  locale,
}: {
  item: AzkarItem;
  href: string;
  label: string;
  when: string;
  locale: string;
}) {
  const snippet = azkarHomeSnippet(item);
  const title = azkarTitle(item, locale);
  return (
    <div className="absolute inset-0">
      <div className="absolute bottom-5 end-3 top-5 w-[48%] max-w-[220px]">
        <Link
          href={href}
          aria-label={label}
          className="flex h-full flex-col justify-center overflow-hidden rounded-[20px] border border-line bg-surface px-3 py-4"
        >
          {title ? <p className="text-[11px] font-semibold tracking-[0.08em] text-muted">{title}</p> : null}
          <p dir="rtl" lang="ar" className="mt-2 text-right text-[22px] font-semibold leading-[1.65] text-ink">
            {snippet.arabic}
          </p>
          <p dir="rtl" lang="ur" className="mt-2 text-right text-[13px] leading-snug text-muted">
            {snippet.urdu}
          </p>
          <p className="mt-3 text-[11px] text-muted">{when}</p>
        </Link>
      </div>
    </div>
  );
}
