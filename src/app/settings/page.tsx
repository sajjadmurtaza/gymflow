"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BodyForm, type BodyDraft } from "@/components/profile/BodyForm";
import { PrivacySettings } from "@/components/shell/PrivacyLock";
import { applyFeel } from "@/components/shell/AppShell";
import { Icon, PageHeader, Toggle, choiceClass } from "@/components/ui/chrome";
import { format } from "@/i18n";
import { useCopy, prefixedPath } from "@/i18n/client";
import { isLocale, localeFlag, locales } from "@/i18n/locales";
import { lifeCopy } from "@/i18n/lifestyle";
import { routineCopy } from "@/i18n/routine";
import { azkarUnlockedFor } from "@/data/muslim-names";
import {
  dayChecks,
  DEFAULT_MOVE,
  loadMovePrefs,
  saveMovePrefs,
  type MovePreferences,
} from "@/services/lifestyle";
import { commitRoutineDay } from "@/services/routine";
import {
  DEFAULT_COMPANION,
  loadCompanionPrefs,
  saveCompanionPrefs,
  COMPANION_MODULES,
  type CompanionPreferences,
} from "@/services/companion";
import {
  DEFAULT_ROUTINE,
  loadRoutinePrefs,
  saveRoutinePrefs,
  type RoutinePreferences,
} from "@/services/routine";
import { progressCopy } from "@/i18n/progress";
import { energyPlan } from "@/services/energy";
import {
  downloadBackup,
  downloadCsv,
  exportTraining,
  importTraining,
  parseBackup,
} from "@/services/backup";
import {
  loadHistory,
  loadProfile,
  resetApplication,
  saveProfile,
} from "@/services/storage";
import type { UserProfile } from "@/types";

export default function SettingsPage() {
  const router = useRouter();
  const { copy, guide, flow, href, locale } = useCopy();
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [feel, setFeel] = useState<UserProfile["feel"]>(undefined);
  const [moves, setMoves] = useState<MovePreferences>(DEFAULT_MOVE);
  const [routineOn, setRoutineOn] =
    useState<RoutinePreferences>(DEFAULT_ROUTINE);
  const [companion, setCompanion] =
    useState<CompanionPreferences>(DEFAULT_COMPANION);
  const [body, setBody] = useState<BodyDraft>({
    age: "",
    sex: null,
    heightCm: "",
    weightKg: "",
    activity: null,
  });
  const life = lifeCopy(locale);
  const floor = progressCopy(locale);
  const confirmed = typed.trim() === flow.resetWord;
  const showAzkar = azkarUnlockedFor(profile);
  const companionModules = COMPANION_MODULES.filter(
    (key) => key !== "azkar" || showAzkar,
  );

  useEffect(() => {
    void loadProfile().then((saved) => {
      setProfile(saved ?? null);
      setFeel(saved?.feel);
      if (!saved) return;
      setBody({
        age: saved.age ? String(saved.age) : "",
        sex: saved.sex ?? saved.feel ?? null,
        heightCm: saved.heightCm ? String(saved.heightCm) : "",
        weightKg: saved.weightKg ? String(saved.weightKg) : "",
        activity: saved.activity ?? null,
      });
    });
    void loadMovePrefs().then(setMoves);
    void loadRoutinePrefs().then(setRoutineOn);
    void loadCompanionPrefs().then(setCompanion);
  }, []);

  async function chooseFeel(next: "woman" | "man") {
    applyFeel(next);
    setFeel(next);
    if (!profile) return;
    const saved = await saveProfile({ ...profile, feel: next });
    setProfile(saved);
  }

  async function changeBody(next: BodyDraft) {
    setBody(next);
    if (!profile || !next.sex || !next.activity) return;
    const plan = energyPlan({
      age: Number(next.age),
      sex: next.sex,
      heightCm: Number(next.heightCm),
      weightKg: Number(next.weightKg),
      activity: next.activity,
      goal: profile.goal,
    });
    if (!plan) return;
    const saved = await saveProfile({
      ...profile,
      age: Number(next.age),
      sex: next.sex,
      heightCm: Number(next.heightCm),
      weightKg: Number(next.weightKg),
      activity: next.activity,
    });
    setProfile(saved);
  }

  async function erase() {
    if (!confirmed || busy) return;
    setBusy(true);
    await resetApplication();
    applyFeel(undefined);
    router.push(href("/"));
  }

  return (
    <main className="px-5 pb-4 pt-2">
      <PageHeader title={flow.settingsTitle} subtitle={flow.settingsLead} />
      <label className="mt-8 block text-[13px] text-muted">
        <span className="inline-flex items-center gap-2">
          <Icon name="globe" className="h-4 w-4" />
          {copy.language}
        </span>
        <span className="relative mt-2 block">
          <select
            value={locale}
            aria-label={copy.language}
            onChange={(event) => {
              const next = event.target.value;
              if (!isLocale(next) || next === locale) return;
              router.push(prefixedPath(next, "/settings"));
            }}
            className="h-12 w-full appearance-none rounded-[14px] bg-surface pe-14 ps-4 text-[16px] text-ink"
          >
            {locales.map((id) => (
              <option key={id} value={id}>
                {localeFlag(id)} {guide.languageName[id]}
              </option>
            ))}
          </select>
          <Icon
            name="chevron"
            className="pointer-events-none absolute end-4 top-1/2 h-6 w-6 -translate-y-1/2 text-ink"
          />
        </span>
      </label>
      <BodyForm draft={body} onChange={(next) => void changeBody(next)} />
      <p className="mt-8 text-[13px] text-muted">{flow.feelAsk}</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {(["woman", "man"] as const).map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => void chooseFeel(option)}
            className={`h-12 rounded-[14px] text-[15px] font-semibold ${choiceClass(feel === option)}`}
          >
            {option === "woman" ? flow.feelWoman : flow.feelMan}
          </button>
        ))}
      </div>
      <h2 className="mt-10 text-[22px] font-semibold">{life.movePrefs}</h2>
      {companionModules.map((key) => (
        <button
          key={key}
          type="button"
          aria-pressed={companion[key]}
          onClick={() => {
            const next = { ...companion, [key]: !companion[key] };
            setCompanion(next);
            void saveCompanionPrefs(next).then(() => dayChecks(Date.now()));
          }}
          className="mt-2 flex h-12 w-full items-center justify-between rounded-[14px] bg-surface px-4 text-[15px]"
        >
          <span>
            {
              {
                water: life.water,
                move: life.move,
                mind: life.mind,
                meals: life.meals,
                sleep: life.sleep,
                fast: life.fasting,
                azkar: life.azkar,
              }[key]
            }
          </span>
          <Toggle on={companion[key]} />
        </button>
      ))}
      {companion.move
        ? (["dailyMove", "dailyPlank"] as const).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={moves[key]}
              onClick={() => {
                const next = { ...moves, [key]: !moves[key] };
                setMoves(next);
                void saveMovePrefs(next);
              }}
              className="mt-2 flex h-12 w-full items-center justify-between rounded-[14px] bg-surface px-4 text-[15px]"
            >
              <span>
                {key === "dailyMove" ? life.dailyMove : life.dailyPlank}
              </span>
              <Toggle on={moves[key]} />
            </button>
          ))
        : null}
      <button
        type="button"
        aria-pressed={routineOn.enabled}
        onClick={() => {
          const next = { ...routineOn, enabled: !routineOn.enabled };
          setRoutineOn(next);
          void saveRoutinePrefs(next).then(() => commitRoutineDay());
        }}
        className="mt-2 flex h-12 w-full items-center justify-between rounded-[14px] bg-surface px-4 text-[15px]"
      >
        <span>{routineCopy[locale].title}</span>
        <Toggle on={routineOn.enabled} />
      </button>
      <PrivacySettings />
      <h2 className="mt-10 text-[22px] font-semibold">{floor.backup}</h2>
      <p className="mt-2 text-[15px] text-muted">{floor.backupLead}</p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button
          type="button"
          className="flex h-14 items-center justify-center rounded-[20px] bg-lime text-[17px] font-semibold text-graphite"
          onClick={() => {
            void exportTraining().then(downloadBackup);
          }}
        >
          {floor.exportData}
        </button>
        <label className="flex h-14 cursor-pointer items-center justify-center rounded-[20px] bg-surface text-[17px] font-semibold">
          {floor.importData}
          <input
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (!file) return;
              void file.text().then((raw) => {
                const backup = parseBackup(raw);
                if (!backup) return;
                void importTraining(backup);
              });
            }}
          />
        </label>
      </div>
      <button
        type="button"
        className="mt-2 flex h-14 w-full items-center justify-center rounded-[20px] bg-surface text-[17px] font-semibold"
        onClick={() => {
          void loadHistory().then((sessions) => downloadCsv(sessions));
        }}
      >
        {floor.exportSheet}
      </button>
      <h2 className="mt-10 text-[22px] font-semibold">{flow.resetTitle}</h2>
      <p className="mt-2 text-[15px] text-muted">{flow.resetBody}</p>
      <label className="mt-6 block text-[13px] text-muted">
        {format(flow.resetPrompt, { word: flow.resetWord })}
        <input
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          className="mt-2 h-14 w-full rounded-[14px] bg-surface px-4 text-[17px] text-ink outline-none"
        />
      </label>
      <button
        type="button"
        disabled={!confirmed || busy}
        onClick={() => void erase()}
        className="mt-6 h-14 w-full rounded-[20px] bg-muscle text-[17px] font-semibold text-graphite disabled:opacity-40"
      >
        {flow.resetAction}
      </button>
    </main>
  );
}
