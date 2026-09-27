"use client";

import { useEffect, useState } from "react";
import { format } from "@/i18n";
import { useCopy } from "@/i18n/client";
import { privacyCopy } from "@/i18n/privacy";
import { unlockPrivacyLock, enablePrivacyLock, privacyStatus, clearPrivacyKey } from "@/services/privacy-lock";
import { resetApplication } from "@/services/storage";

export function PrivacyLockScreen({ onOpen }: { onOpen: () => void }) {
  const { locale, flow } = useCopy();
  const copy = privacyCopy[locale];
  const [pass, setPass] = useState("");
  const [note, setNote] = useState("");
  const [typed, setTyped] = useState("");
  const confirmed = typed.trim() === flow.resetWord;

  return (
    <main className="px-5 pb-16 pt-8">
      <h1 className="text-[28px] font-semibold">{copy.unlockTitle}</h1>
      <p className="mt-3 text-[15px] text-muted">{copy.warning}</p>
      <label className="mt-6 block text-[13px] text-muted">
        {copy.passphrase}
        <input
          type="password"
          value={pass}
          autoComplete="current-password"
          onChange={(event) => setPass(event.target.value)}
          className="mt-2 h-14 w-full rounded-[14px] bg-surface px-4 text-[17px] text-ink outline-none"
        />
      </label>
      <button
        type="button"
        disabled={pass.length === 0}
        onClick={() => {
          void unlockPrivacyLock(pass).then((opened) => {
            if (opened) onOpen();
            else setNote(copy.wrong);
          });
        }}
        className="mt-6 h-14 w-full rounded-[20px] bg-lime text-[17px] font-semibold text-graphite disabled:opacity-40"
      >
        {copy.unlock}
      </button>
      {note ? <p className="mt-3 text-[14px] text-muted">{note}</p> : null}
      <h2 className="mt-12 text-[22px] font-semibold">{flow.resetTitle}</h2>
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
        disabled={!confirmed}
        onClick={() => {
          void resetApplication().then(onOpen);
        }}
        className="mt-6 h-14 w-full rounded-[20px] bg-muscle text-[17px] font-semibold text-graphite disabled:opacity-40"
      >
        {flow.resetAction}
      </button>
    </main>
  );
}

export function PrivacySettings() {
  const { locale } = useCopy();
  const copy = privacyCopy[locale];
  const [status, setStatus] = useState<"off" | "locked" | "open">("off");
  const [pass, setPass] = useState("");
  const [again, setAgain] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    void privacyStatus().then(setStatus);
  }, []);

  if (status === "open") {
    return (
      <section className="mt-10">
        <h2 className="text-[22px] font-semibold">{copy.title}</h2>
        <p className="mt-2 text-[15px] text-muted">{copy.on}</p>
        <p className="mt-2 text-[15px] text-muted">{copy.warning}</p>
        <button
          type="button"
          onClick={() => {
            clearPrivacyKey();
            window.location.reload();
          }}
          className="mt-6 h-14 w-full rounded-[20px] bg-surface text-[17px] font-semibold"
        >
          {copy.lock}
        </button>
      </section>
    );
  }

  return (
    <section className="mt-10">
      <h2 className="text-[22px] font-semibold">{copy.title}</h2>
      <p className="mt-2 text-[15px] text-muted">{copy.lead}</p>
      <p className="mt-2 text-[15px] text-muted">{copy.warning}</p>
      <label className="mt-6 block text-[13px] text-muted">
        {copy.passphrase}
        <input
          type="password"
          value={pass}
          autoComplete="new-password"
          onChange={(event) => setPass(event.target.value)}
          className="mt-2 h-14 w-full rounded-[14px] bg-surface px-4 text-[17px] text-ink outline-none"
        />
      </label>
      <label className="mt-4 block text-[13px] text-muted">
        {copy.confirm}
        <input
          type="password"
          value={again}
          autoComplete="new-password"
          onChange={(event) => setAgain(event.target.value)}
          className="mt-2 h-14 w-full rounded-[14px] bg-surface px-4 text-[17px] text-ink outline-none"
        />
      </label>
      <button
        type="button"
        onClick={() => {
          if (pass !== again) {
            setNote(copy.mismatch);
            return;
          }
          void enablePrivacyLock(pass).then((result) => {
            if (result === "short") setNote(copy.short);
            else if (result === "pin") setNote(copy.pin);
            else {
              setNote(copy.on);
              setStatus("open");
              setPass("");
              setAgain("");
            }
          });
        }}
        className="mt-6 h-14 w-full rounded-[20px] bg-lime text-[17px] font-semibold text-graphite"
      >
        {copy.enable}
      </button>
      {note ? <p className="mt-3 text-[14px] text-muted">{note}</p> : null}
    </section>
  );
}
