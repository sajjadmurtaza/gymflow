"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useWallClock } from "@/components/shell/useWallClock";
import { AdviceArt } from "@/components/visuals/AdviceArt";
import { adviceCopy } from "@/i18n/advice";
import { format } from "@/i18n";
import { useCopy } from "@/i18n/client";
import { dismissAdvice } from "@/services/recommendations";
import { formatDuration } from "@/services/lifestyle";
import { remainingMs } from "@/services/timing";

const LENGTH: Record<string, number> = {
  "warmup-upper": 3 * 60_000,
  "warmup-lower": 3 * 60_000,
  recovery: 10 * 60_000,
  cooldown: 3 * 60_000,
};

export default function AdvicePage() {
  const params = useParams<{ kind: string }>();
  const kind = params.kind;
  const router = useRouter();
  const { copy: app, href, locale } = useCopy();
  const copy = adviceCopy(locale);
  const minutes = (LENGTH[kind] ?? 0) / 60_000;
  const [started, setStarted] = useState<number | null>(null);
  const now = useWallClock(started !== null);

  useEffect(() => {
    if (!LENGTH[kind]) return;
    const key = `gymflow-advice-timer:${kind}`;
    const saved = Number(sessionStorage.getItem(key));
    const start = Number.isFinite(saved) && saved > 0 ? saved : Date.now();
    if (!(saved > 0)) sessionStorage.setItem(key, String(start));
    queueMicrotask(() => setStarted(start));
  }, [kind]);

  const art = kind === "warmup-upper" ? "upper" : kind === "warmup-lower" ? "lower" : "calm";
  const title =
    kind === "warmup-upper"
      ? copy.warmupUpperTitle
      : kind === "warmup-lower"
        ? copy.warmupLowerTitle
        : kind === "cooldown"
          ? copy.cooldownTitle
          : copy.recoveryTitle;
  const remaining = started === null ? LENGTH[kind] ?? 0 : remainingMs(started + (LENGTH[kind] ?? 0), now);

  return (
    <main className="px-5 pb-10 pt-12">
      <Link href={href("/")} className="text-[15px] text-muted">
        {app.homeToday}
      </Link>
      <section className="mt-6 overflow-hidden rounded-[20px] bg-surface">
        <div className="flex h-52 items-center justify-center bg-elevated">
          <AdviceArt kind={art} />
        </div>
        <div className="p-5">
          <h1 className="text-[28px] font-semibold">{LENGTH[kind] ? title : app.homeToday}</h1>
          {LENGTH[kind] && (
            <>
              <p className="mt-3 text-[40px] font-semibold tabular-nums leading-none">{formatDuration(remaining)}</p>
              <p className="mt-2 text-[15px] text-muted">{format(copy.minutes, { count: minutes })}</p>
              <button
                type="button"
                onClick={() => {
                  dismissAdvice(kind);
                  router.push(href("/"));
                }}
                className="mt-6 flex h-14 w-full items-center justify-center rounded-[20px] bg-lime text-[17px] font-semibold text-graphite"
              >
                {copy.done}
              </button>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
