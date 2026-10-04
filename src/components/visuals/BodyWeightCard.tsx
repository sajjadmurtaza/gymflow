"use client";

import { useEffect, useState } from "react";
import { format } from "@/i18n";
import { energyPlan } from "@/services/energy";
import { onSaved } from "@/services/saved";
import {
  chartBounds,
  goalKg,
  loadWeighIns,
  saveWeighIn,
  weighDelta,
  type WeighIn,
} from "@/services/weigh";
import { loadProfile, saveProfile } from "@/services/storage";
import type { UserProfile } from "@/types";

export function BodyWeightCard({
  profile,
  copy,
}: {
  profile: UserProfile;
  copy: {
    bodyWeight: string;
    logWeight: string;
    kgToLose: string;
    kgToGain: string;
    atGoal: string;
    unit: string;
  };
}) {
  const [rows, setRows] = useState<WeighIn[]>([]);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(String(profile.weightKg ?? 70));

  useEffect(() => {
    let live = true;
    const load = () => {
      void loadWeighIns().then((next) => {
        if (!live) return;
        setRows(next);
        const last = next.at(-1)?.kg ?? profile.weightKg;
        if (last) setDraft(String(last));
      });
    };
    load();
    const stop = onSaved(load);
    return () => {
      live = false;
      stop();
    };
  }, [profile.weightKg]);

  const seeded =
    rows.length > 0
      ? rows
      : profile.weightKg
        ? [{ day: "now", kg: profile.weightKg }]
        : [];
  const current = seeded.at(-1)?.kg;
  const plan = energyPlan(profile);
  const goal =
    current != null && plan
      ? goalKg(current, profile.heightCm, plan.aim)
      : null;
  const delta = weighDelta(rows);
  const bounds = chartBounds(seeded, goal);
  const range = bounds.max - bounds.min || 1;

  async function save() {
    const kg = Number(draft);
    if (!Number.isInteger(kg) || kg < 40 || kg > 150) return;
    setOpen(false);
    await saveWeighIn(kg);
    await saveProfile({ ...profile, weightKg: kg, updatedAt: new Date() });
  }

  const gap =
    current != null && goal != null
      ? Math.round((current - goal) * 10) / 10
      : 0;
  const goalLine =
    current == null || goal == null || plan?.aim === "keep" || gap === 0
      ? copy.atGoal
      : format(plan?.aim === "lose" ? copy.kgToLose : copy.kgToGain, {
          goal,
          delta: Math.abs(gap),
        });

  return (
    <section className="mt-3 rounded-[20px] bg-surface p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[13px] font-medium tracking-[0.14em] text-muted">
            {copy.bodyWeight}
          </p>
          {current != null ? (
            <>
              <p className="mt-1 text-[32px] font-semibold leading-none tabular-nums">
                {current}
                <span className="ms-1 text-[15px] font-medium text-muted">
                  {copy.unit}
                </span>
                {delta != null && delta !== 0 ? (
                  <span
                    className={`ms-2 text-[15px] font-medium ${delta < 0 ? "text-ok" : "text-warn"}`}
                  >
                    {delta > 0 ? `↑ ${delta}` : `↓ ${Math.abs(delta)}`}
                  </span>
                ) : null}
              </p>
              <p className="mt-2 text-[13px] text-muted">{goalLine}</p>
            </>
          ) : (
            <p className="mt-2 text-[15px] text-muted">{copy.logWeight}</p>
          )}
        </div>
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="text-[15px] font-semibold text-lime"
        >
          {copy.logWeight}
        </button>
      </div>
      {open ? (
        <div className="mt-4 flex items-center gap-3">
          <input
            inputMode="numeric"
            value={draft}
            onChange={(event) => {
              const digits = event.target.value.replace(/\D/g, "");
              if (digits === "" || Number(digits) <= 150) setDraft(digits);
            }}
            className="h-14 w-24 rounded-[14px] bg-elevated px-3 text-center text-[22px] font-semibold tabular-nums"
            aria-label={copy.bodyWeight}
          />
          <button
            type="button"
            onClick={() => void save()}
            className="h-14 flex-1 rounded-[20px] bg-lime text-[17px] font-semibold text-graphite"
          >
            {copy.logWeight}
          </button>
        </div>
      ) : null}
      {seeded.length > 1 ? (
        <svg
          viewBox="0 0 320 120"
          className="mt-4 h-28 w-full"
          aria-hidden="true"
        >
          {(() => {
            const line = seeded.map((row, index) => {
              const x = 8 + (index / Math.max(1, seeded.length - 1)) * 304;
              const y = 108 - ((row.kg - bounds.min) / range) * 96;
              return `${x},${y}`;
            });
            const first = line[0]?.split(",")[0] ?? "8";
            const last = line.at(-1)?.split(",")[0] ?? "312";
            return (
              <>
                {goal != null ? (
                  <line
                    x1="8"
                    x2="312"
                    y1={108 - ((goal - bounds.min) / range) * 96}
                    y2={108 - ((goal - bounds.min) / range) * 96}
                    stroke="#f5c451"
                    strokeDasharray="6 6"
                    strokeWidth="1.5"
                  />
                ) : null}
                <polygon
                  fill="#d8ff5a22"
                  points={`${first},108 ${line.join(" ")} ${last},108`}
                />
                <polyline
                  fill="none"
                  stroke="#d8ff5a"
                  strokeWidth="2.5"
                  points={line.join(" ")}
                />
              </>
            );
          })()}
        </svg>
      ) : null}
    </section>
  );
}
