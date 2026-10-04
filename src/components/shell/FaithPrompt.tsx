"use client";

import { useState } from "react";
import { azkarPromptDue } from "@/data/muslim-names";
import { useCopy } from "@/i18n/client";
import { lifeCopy } from "@/i18n/lifestyle";
import { DEFAULT_COMPANION, loadCompanionPrefs, saveCompanionPrefs } from "@/services/companion";
import { FAITH_NOTE_LIMIT, saveProfile } from "@/services/storage";
import type { UserProfile } from "@/types";

export function FaithPrompt({
  profile,
  onResolved,
}: {
  profile: UserProfile | null;
  onResolved: (next: UserProfile) => void;
}) {
  const { locale } = useCopy();
  const copy = lifeCopy(locale);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  if (!azkarPromptDue(profile) || !profile) return null;
  const current = profile;

  async function answer(muslim: boolean) {
    if (busy) return;
    setBusy(true);
    const next: UserProfile = {
      ...current,
      muslim,
      muslimNote: muslim ? note.trim().slice(0, FAITH_NOTE_LIMIT) : undefined,
    };
    const saved = await saveProfile(next);
    const prefs = await loadCompanionPrefs();
    await saveCompanionPrefs({ ...(prefs ?? DEFAULT_COMPANION), azkar: muslim });
    onResolved(saved);
    setBusy(false);
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/70 p-4 sm:items-center">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="faith-ask"
        className="w-full max-w-[400px] rounded-[22px] bg-surface px-5 pb-6 pt-5 text-ink"
      >
        <h2 id="faith-ask" className="text-[22px] font-semibold leading-tight">
          {copy.azkarFaithAsk}
        </h2>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">{copy.azkarFaithLead}</p>
        <label className="mt-5 block text-[13px] text-muted">
          {copy.azkarFaithNote}
          <textarea
            value={note}
            maxLength={FAITH_NOTE_LIMIT}
            rows={2}
            onChange={(event) => setNote(event.target.value.slice(0, FAITH_NOTE_LIMIT))}
            className="mt-2 w-full resize-none rounded-[14px] bg-graphite px-3 py-3 text-[15px] text-ink outline-none"
          />
        </label>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => void answer(false)}
            className="h-12 rounded-[14px] bg-graphite text-[15px] font-semibold text-muted"
          >
            {copy.azkarFaithNo}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void answer(true)}
            className="h-12 rounded-[14px] bg-lime text-[15px] font-semibold text-graphite"
          >
            {copy.azkarFaithYes}
          </button>
        </div>
      </div>
    </div>
  );
}
