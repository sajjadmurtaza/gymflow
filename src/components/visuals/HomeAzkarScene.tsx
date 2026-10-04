"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { azkarHomeKind, azkarHomeSnippet, type AzkarItem } from "@/data/azkar";

const NASKH = "font-[family-name:var(--font-naskh)] font-normal";
const SHUFFLE_MS = 8_000;

type Frame = { kind: string; text: string; rtl: boolean; lang: string };

function framesFor(
  items: AzkarItem[],
  kinds: { dua: string; quran: string; azkar: string },
  urdu: boolean,
): Frame[] {
  const frames: Frame[] = [];
  for (const item of items) {
    const snippet = azkarHomeSnippet(item);
    const kind = kinds[azkarHomeKind(item)];
    const arabic = snippet.arabic.replace(/\s+/g, " ").trim();
    const local = urdu
      ? snippet.urdu.trim()
      : item.meaning.split(/[.!?]/)[0]?.trim() || "";
    if (arabic) frames.push({ kind, text: arabic, rtl: true, lang: "ar" });
    if (local && local !== arabic)
      frames.push({ kind, text: local, rtl: urdu, lang: urdu ? "ur" : "en" });
  }
  return frames;
}

export function HomeAzkarScene({
  items,
  href,
  label,
  kinds,
  urdu,
}: {
  items: AzkarItem[];
  href: string;
  label: string;
  kinds: { dua: string; quran: string; azkar: string };
  urdu: boolean;
}) {
  const ids = items.map((item) => item.id).join("|");
  const frames = useMemo(
    () => framesFor(items, kinds, urdu),
    [ids, urdu, kinds.azkar, kinds.dua, kinds.quran],
  );
  const [index, setIndex] = useState(0);
  useEffect(() => {
    setIndex(0);
    if (frames.length < 2) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % frames.length);
    }, SHUFFLE_MS);
    return () => window.clearInterval(timer);
  }, [ids, frames.length]);
  const frame = frames[index] ?? frames[0];
  if (!frame) return null;
  return (
    <Link
      href={href}
      aria-label={label}
      className="mt-2.5 block min-w-0 border-t border-ink/10 pt-2.5"
    >
      <p className="text-[9px] font-medium uppercase tracking-[0.18em] text-lime">
        {frame.kind}
      </p>
      <p
        dir={frame.rtl ? "rtl" : "ltr"}
        lang={frame.lang}
        aria-live="polite"
        className={`mt-1 line-clamp-2 min-h-[2.5rem] text-[14px] leading-snug text-ink/85 ${frame.rtl ? NASKH : ""}`}
      >
        {frame.text}
      </p>
    </Link>
  );
}
