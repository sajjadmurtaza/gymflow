"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Toggle } from "@/components/ui/chrome";
import { AzkarAuthBadge, AzkarWordSheet } from "@/components/visuals/AzkarWordSheet";
import {
  AZKAR_CATEGORIES,
  azkarFor,
  azkarMeaning,
  azkarNote,
  azkarTitle,
  searchAzkar,
  wordsFor,
  type AzkarAuthenticity,
  type AzkarCategory,
} from "@/data/azkar";
import { azkarUnlockedFor } from "@/data/muslim-names";
import { format } from "@/i18n";
import { useCopy } from "@/i18n/client";
import { lifeCopy, type LifeCopy } from "@/i18n/lifestyle";
import { dayKey } from "@/services/day";
import { dayChecks, loadAzkar, saveAzkar, type AzkarCheckin } from "@/services/lifestyle";
import { loadProfile } from "@/services/storage";

function categoryLabel(copy: LifeCopy, id: AzkarCategory): string {
  const map: Record<AzkarCategory, string> = {
    all: copy.azkarCatAll,
    morning: copy.azkarMorning,
    evening: copy.azkarEvening,
    namaz: copy.azkarCatNamaz,
    tahajjud: copy.azkarCatTahajjud,
    sleep: copy.azkarCatSleep,
    daily: copy.azkarCatDaily,
    quran: copy.azkarCatQuran,
    forgiveness: copy.azkarCatForgiveness,
    protection: copy.azkarCatProtection,
    rizq: copy.azkarCatRizq,
    parents: copy.azkarCatParents,
    janazah: copy.azkarCatJanazah,
  };
  return map[id];
}

function authLabel(copy: LifeCopy, authenticity: AzkarAuthenticity): string {
  if (authenticity === "quran") return copy.azkarAuthQuran;
  if (authenticity === "sahih") return copy.azkarAuthSahih;
  if (authenticity === "hasan") return copy.azkarAuthHasan;
  if (authenticity === "athar") return copy.azkarAuthAthar;
  return copy.azkarAuthGeneral;
}

export default function AzkarPage() {
  const router = useRouter();
  const { locale, href } = useCopy();
  const copy = lifeCopy(locale);
  const urdu = locale === "ur";
  const [category, setCategory] = useState<AzkarCategory>("morning");
  const [query, setQuery] = useState("");
  const [log, setLog] = useState<AzkarCheckin | null>(null);
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const searching = query.trim().length > 0;
  const items = useMemo(
    () => (searching ? searchAzkar(query) : azkarFor(category)),
    [category, query, searching],
  );

  useEffect(() => {
    void loadProfile().then((profile) => {
      if (!azkarUnlockedFor(profile?.name)) {
        setAllowed(false);
        router.replace(href("/"));
        return;
      }
      setAllowed(true);
    });
    void loadAzkar(dayKey()).then((saved) => setLog(saved ?? null));
  }, [href, router]);

  async function toggle(field: "morning" | "evening") {
    const day = dayKey();
    const next: AzkarCheckin = {
      id: day,
      day,
      morning: log?.morning ?? false,
      evening: log?.evening ?? false,
      [field]: !(log?.[field] ?? false),
    };
    setLog(await saveAzkar(next));
    void dayChecks();
  }

  const checkField = category === "morning" || category === "evening" ? category : null;

  if (allowed !== true) return null;

  return (
    <main className="px-5 pb-24 pt-2">
      <p className="text-[13px] font-medium tracking-[0.14em] text-muted">{copy.azkar}</p>
      <h1 className="mt-2 text-[32px] font-semibold leading-tight">{copy.azkarAsk}</h1>
      <p className="mt-2 text-[15px] text-muted">{copy.azkarLead}</p>

      <label className="mt-5 block">
        <span className="sr-only">{copy.azkarSearch}</span>
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={copy.azkarSearch}
          className="h-12 w-full rounded-[14px] bg-surface px-4 text-[16px] text-ink placeholder:text-muted"
        />
      </label>

      {!searching ? (
        <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
          {AZKAR_CATEGORIES.map((id) => {
            const on = category === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={on}
                onClick={() => setCategory(id)}
                className={`h-11 shrink-0 rounded-[14px] px-4 text-[14px] font-semibold ${
                  on ? "bg-lime text-graphite" : "bg-surface text-ink"
                }`}
              >
                {categoryLabel(copy, id)}
              </button>
            );
          })}
        </div>
      ) : (
        <p className="mt-4 text-[13px] text-muted">
          {format(copy.azkarSearchCount, { count: items.length })}
        </p>
      )}

      {checkField ? (
        <button
          type="button"
          onClick={() => void toggle(checkField)}
          className="mt-4 flex min-h-14 w-full items-center justify-between rounded-[14px] bg-surface px-4 text-left text-[16px]"
          aria-pressed={Boolean(log?.[checkField])}
        >
          <span>{checkField === "morning" ? copy.azkarMorningAsk : copy.azkarEveningAsk}</span>
          <Toggle on={Boolean(log?.[checkField])} />
        </button>
      ) : null}

      <ol className="mt-6 space-y-4">
        {items.map((item, index) => {
          const title = azkarTitle(item, locale);
          const note = azkarNote(item, locale);
          const words = wordsFor(item.id);
          const when = urdu ? item.whenUr : item.whenEn;
          return (
            <li key={item.id} className="rounded-[20px] bg-surface p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 space-y-2">
                  <p className="text-[13px] font-medium tracking-[0.08em] text-muted">
                    {title ?? format(copy.azkarItem, { count: index + 1 })}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <AzkarAuthBadge authenticity={item.authenticity} label={authLabel(copy, item.authenticity)} />
                    {item.times ? (
                      <span className="rounded-[8px] bg-graphite px-2 py-0.5 text-[11px] font-semibold text-lime">
                        {format(copy.azkarTimes, { count: item.times })}
                      </span>
                    ) : item.countNoteUr ? (
                      <span className="rounded-[8px] bg-elevated px-2 py-0.5 text-[11px] font-medium text-muted">
                        {urdu ? item.countNoteUr : copy.azkarNoCount}
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>

              <p className="mt-3 text-[13px] text-muted">
                <span className="font-medium text-ink">{copy.azkarWhen}: </span>
                {when}
              </p>

              {words ? (
                <AzkarWordSheet
                  words={words}
                  fullUrduLabel={copy.azkarFull}
                  romanLabel={copy.azkarRoman}
                  englishLabel={copy.azkarEnglish}
                  fullUrdu={item.meaningUr}
                  romanFull={item.transliteration}
                  english={urdu ? undefined : azkarMeaning(item, locale)}
                />
              ) : (
                <>
                  <p dir="rtl" lang="ar" className="mt-3 text-right text-[24px] font-semibold leading-[1.85]">
                    {item.arabic}
                  </p>
                  <p dir="ltr" className="mt-3 text-[14px] leading-relaxed text-muted">
                    {item.transliteration}
                  </p>
                  <p dir="rtl" lang="ur" className="mt-2 text-[15px] leading-relaxed">
                    {item.meaningUr}
                  </p>
                </>
              )}

              {note ? (
                <p
                  dir={urdu ? "rtl" : "ltr"}
                  lang={urdu ? "ur" : "en"}
                  className="mt-3 text-[13px] leading-relaxed text-muted"
                >
                  {note}
                </p>
              ) : null}
              {item.source ? (
                <p className="mt-3 text-[12px] text-muted">
                  {copy.azkarSource}: {item.source}
                </p>
              ) : null}
              {searching ? (
                <p className="mt-2 text-[12px] text-muted">
                  {item.categories.map((id) => categoryLabel(copy, id)).join(" · ")}
                </p>
              ) : null}
            </li>
          );
        })}
      </ol>

      {!items.length ? <p className="mt-8 text-[15px] text-muted">{copy.azkarEmpty}</p> : null}
      <p className="mt-6 text-[13px] leading-relaxed text-muted">{copy.azkarNote}</p>
    </main>
  );
}
