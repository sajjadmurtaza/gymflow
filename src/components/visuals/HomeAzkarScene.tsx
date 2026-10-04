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
          className="flex h-full flex-col justify-center overflow-hidden rounded-[22px] border border-[#d5c9b0] bg-[#fff8eb] px-3 py-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.55)]"
        >
          {title ? <p className="text-[11px] font-semibold tracking-[0.08em] text-[#7a6a4a]">{title}</p> : null}
          <p dir="rtl" lang="ar" className="mt-2 text-right text-[22px] font-semibold leading-[1.65] text-[#14110e]">
            {snippet.arabic}
          </p>
          <p dir="rtl" lang="ur" className="mt-2 text-right text-[13px] leading-snug text-[#3a3226]">
            {snippet.urdu}
          </p>
          <p className="mt-3 text-[11px] text-[#7a6a4a]">{when}</p>
        </Link>
      </div>
    </div>
  );
}
