"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BodyForm, type BodyDraft } from "@/components/profile/BodyForm";
import { applyFeel } from "@/components/shell/AppShell";
import { format } from "@/i18n";
import { useCopy, prefixedPath } from "@/i18n/client";
import { isLocale, locales } from "@/i18n/locales";
import { lifeCopy } from "@/i18n/lifestyle";
import { DEFAULT_MOVE, loadMovePrefs, saveMovePrefs, type MovePreferences } from "@/services/lifestyle";
import { energyPlan } from "@/services/energy";
import { loadProfile, resetApplication, saveProfile } from "@/services/storage";
import type { UserProfile } from "@/types";

export default function SettingsPage() {
  const router = useRouter();
  const { copy, guide, flow, href, locale } = useCopy();
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [feel, setFeel] = useState<UserProfile["feel"]>(undefined);
  const [moves, setMoves] = useState<MovePreferences>(DEFAULT_MOVE);
  const [body, setBody] = useState<BodyDraft>({ age: "", sex: null, heightCm: "", weightKg: "", activity: null });
  const life = lifeCopy(locale);
  const confirmed = typed.trim() === flow.resetWord;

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
    <main className="px-5 pb-8 pt-12">
      <h1 className="text-[32px] font-semibold">{flow.settingsTitle}</h1>
      <p className="mt-2 text-[15px] text-muted">{flow.settingsLead}</p>
      <label className="mt-8 block text-[13px] text-muted">
        {copy.language}
        <select
          value={locale}
          aria-label={copy.language}
          onChange={(event) => {
            const next = event.target.value;
            if (!isLocale(next) || next === locale) return;
            router.push(prefixedPath(next, "/settings"));
          }}
          className="mt-2 h-14 w-full rounded-[14px] bg-surface px-4 text-[17px] text-ink"
        >
          {locales.map((id) => (
            <option key={id} value={id}>
              {guide.languageName[id]}
            </option>
          ))}
        </select>
      </label>
      <BodyForm draft={body} onChange={(next) => void changeBody(next)} />
      <p className="mt-8 text-[13px] text-muted">{flow.feelAsk}</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {(["woman", "man"] as const).map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => void chooseFeel(option)}
            className={`h-14 rounded-[14px] text-[17px] font-semibold ${
              feel === option ? "bg-lime text-graphite" : "bg-surface text-ink"
            }`}
          >
            {option === "woman" ? flow.feelWoman : flow.feelMan}
          </button>
        ))}
      </div>
      <h2 className="mt-10 text-[22px] font-semibold">{life.movePrefs}</h2>
      {(["dailyMove", "dailyPlank"] as const).map((key) => (
        <button
          key={key}
          type="button"
          onClick={() => {
            const next = { ...moves, [key]: !moves[key] };
            setMoves(next);
            void saveMovePrefs(next);
          }}
          className="mt-3 flex h-14 w-full items-center justify-between rounded-[14px] bg-surface px-4 text-[17px]"
        >
          <span>{key === "dailyMove" ? life.dailyMove : life.dailyPlank}</span>
          <span className={moves[key] ? "text-lime" : "text-muted"}>{moves[key] ? "✓" : "○"}</span>
        </button>
      ))}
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
