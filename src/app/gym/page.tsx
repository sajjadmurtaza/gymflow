"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { sheetClass } from "@/components/shell/AppShell";
import { PageHeader } from "@/components/ui/chrome";
import { EquipmentIcon } from "@/components/visuals/EquipmentIcon";
import { EXERCISES } from "@/data/exercises/catalog";
import { equipmentName, muscleName } from "@/i18n";
import { useCopy } from "@/i18n/client";
import type { EquipmentId, GymProfile, UserProfile } from "@/types";
import { teachCopy } from "@/i18n/teach";
import {
  loadActive,
  loadGym,
  loadGyms,
  loadProfile,
  rebuildProgram,
  saveGym,
} from "@/services/storage";

const GROUPS: {
  labelKey: "gymFree" | "gymMachines" | "gymBody" | "gymCardio";
  items: EquipmentId[];
}[] = [
  {
    labelKey: "gymFree",
    items: ["barbell", "dumbbell", "kettlebell", "bench"],
  },
  {
    labelKey: "gymMachines",
    items: [
      "cable_station",
      "smith_machine",
      "chest_press_machine",
      "shoulder_press_machine",
      "lat_pulldown",
      "seated_row",
      "pec_deck",
      "preacher_curl",
      "tricep_pushdown",
      "leg_press",
      "hack_squat",
      "leg_extension",
      "leg_curl",
    ],
  },
  {
    labelKey: "gymBody",
    items: ["pull_up_bar", "dip_bar", "resistance_bands", "bodyweight"],
  },
  {
    labelKey: "gymCardio",
    items: [
      "treadmill",
      "exercise_bike",
      "ab_crunch_machine",
      "back_extension",
    ],
  },
];

export default function GymPage() {
  const { copy, guide, flow, href, locale } = useCopy();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [gym, setGym] = useState<GymProfile | null>(null);
  const [gyms, setGyms] = useState<GymProfile[]>([]);
  const [selected, setSelected] = useState<EquipmentId[]>([]);
  const [query, setQuery] = useState("");
  const [detail, setDetail] = useState<EquipmentId | null>(null);
  const [pendingGym, setPendingGym] = useState<GymProfile | null>(null);

  useEffect(() => {
    Promise.all([loadProfile(), loadGym(), loadGyms()]).then(
      ([nextProfile, nextGym, savedGyms]) => {
        setProfile(nextProfile ?? null);
        setGym(nextGym ?? null);
        setGyms(savedGyms);
        setSelected(nextGym?.availableEquipment ?? []);
      },
    );
  }, []);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return GROUPS.map((group) => ({
      ...group,
      items: group.items.filter((id) =>
        equipmentName(locale, id).toLowerCase().includes(needle),
      ),
    })).filter((group) => group.items.length > 0);
  }, [locale, query]);

  async function persist(next: EquipmentId[]) {
    const now = new Date();
    const stored: GymProfile = {
      id: gym?.id ?? "main-gym",
      name: gym?.name || teachCopy(locale).myGym,
      availableEquipment: next,
      machineSetups: gym?.machineSetups ?? [],
      isDefault: true,
      createdAt: gym?.createdAt ?? now,
      updatedAt: now,
    };
    setSelected(next);
    setGym(stored);
    await saveGym(stored);
    setGyms(await loadGyms());
    if (profile && next.length > 0 && !(await loadActive()))
      await rebuildProgram(profile, next, stored.id);
  }

  function toggle(id: EquipmentId) {
    const next = selected.includes(id)
      ? selected.filter((item) => item !== id)
      : [...selected, id];
    void persist(next);
  }

  const detailExercise = detail
    ? EXERCISES.find((exercise) => exercise.equipment.includes(detail))
    : undefined;
  const atHome = selected.length === 1 && selected[0] === "bodyweight";

  return (
    <main className="px-5 pb-24 pt-2 lg:pb-4">
      <PageHeader title={copy.gymTitle} subtitle={copy.gymLead} />
      <div className="mt-4 flex flex-wrap gap-2">
        {gyms.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`h-11 rounded-full px-4 text-[14px] font-semibold ${item.isDefault || item.id === gym?.id ? "bg-lime text-graphite" : "bg-surface"}`}
            onClick={() => {
              void loadActive().then((active) => {
                if (active) {
                  setPendingGym(item);
                  return;
                }
                setGym({ ...item, isDefault: true });
                setSelected(item.availableEquipment);
                void saveGym({
                  ...item,
                  isDefault: true,
                  updatedAt: new Date(),
                }).then(async () => {
                  setGyms(await loadGyms());
                  if (profile)
                    await rebuildProgram(
                      profile,
                      item.availableEquipment,
                      item.id,
                    );
                });
              });
            }}
          >
            {item.name || teachCopy(locale).myGym}
          </button>
        ))}
        <button
          type="button"
          className="h-11 rounded-full bg-surface px-4 text-[14px] font-semibold"
          onClick={() => {
            const now = new Date();
            const home: GymProfile = {
              id: crypto.randomUUID(),
              name: teachCopy(locale).homeGym,
              availableEquipment: ["dumbbell", "bench", "bodyweight"],
              machineSetups: [],
              isDefault: true,
              createdAt: now,
              updatedAt: now,
            };
            void loadActive().then((active) => {
              if (active) {
                setPendingGym(home);
                return;
              }
              setGym(home);
              setSelected(home.availableEquipment);
              void saveGym(home).then(async () => {
                setGyms(await loadGyms());
                if (profile)
                  await rebuildProgram(
                    profile,
                    home.availableEquipment,
                    home.id,
                  );
              });
            });
          }}
        >
          {teachCopy(locale).addHome}
        </button>
      </div>
      <button
        type="button"
        onClick={() => void persist(["bodyweight"])}
        className={`mt-5 w-full rounded-[20px] p-5 text-left ${atHome ? "bg-surface ring-1 ring-lime" : "bg-surface"}`}
      >
        <p className="text-[13px] tracking-[0.12em] text-muted">
          {copy.gymHome}
        </p>
        <p className="mt-2 text-[22px] font-semibold">{copy.gymHomeUse}</p>
        <p className="mt-2 text-[15px] text-muted">{copy.gymHomeLead}</p>
      </button>
      {profile && selected.length > 0 && (
        <Link
          href={href("/")}
          className="fixed bottom-24 left-1/2 z-20 flex h-14 w-[min(calc(100%-2.5rem),390px)] -translate-x-1/2 items-center justify-center rounded-[20px] bg-lime text-[17px] font-semibold text-graphite lg:static lg:mt-5 lg:w-full lg:translate-x-0"
        >
          {guide.onboardStart}
        </Link>
      )}
      <input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={flow.search}
        className="mt-5 h-12 w-full rounded-[14px] bg-surface px-4 text-[15px] outline-none"
      />
      <div className="mt-6 space-y-6">
        {visible.map((group) => (
          <section key={group.labelKey}>
            <p className="text-[13px] tracking-[0.12em] text-muted">
              {copy[group.labelKey]}
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-4">
              {group.items.map((id) => {
                const on = selected.includes(id);
                return (
                  <div
                    key={id}
                    className={`rounded-[16px] p-3 ${on ? "bg-lime/15 ring-1 ring-lime" : "bg-surface"}`}
                  >
                    <button
                      type="button"
                      onClick={() => toggle(id)}
                      className="w-full text-left"
                    >
                      <div className="overflow-hidden rounded-[12px]">
                        <EquipmentIcon id={id} />
                      </div>
                      <p className="mt-2 text-[15px] font-semibold">
                        {equipmentName(locale, id)}
                      </p>
                      <p
                        className={`mt-1 text-[13px] ${on ? "text-lime" : "text-muted"}`}
                      >
                        {on ? guide.available : guide.add}
                      </p>
                    </button>
                    <button
                      type="button"
                      className="mt-2 text-[13px] text-muted"
                      onClick={() => setDetail(id)}
                    >
                      {flow.whatIsThis}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
      {pendingGym && (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/70">
          <section
            className={`rounded-t-[28px] bg-surface px-5 pb-8 pt-5 ${sheetClass}`}
          >
            <p className="text-[17px] font-bold">
              {teachCopy(locale).switchAsk}
            </p>
            <button
              type="button"
              className="mt-5 h-12 w-full rounded-full bg-lime text-[16px] font-bold text-graphite"
              onClick={() => {
                const item = pendingGym;
                setPendingGym(null);
                setGym({ ...item, isDefault: true });
                setSelected(item.availableEquipment);
                void saveGym({
                  ...item,
                  isDefault: true,
                  updatedAt: new Date(),
                }).then(async () => setGyms(await loadGyms()));
              }}
            >
              {teachCopy(locale).switchAfter}
            </button>
            <button
              type="button"
              className="mt-3 h-12 w-full text-[16px] font-semibold text-muted"
              onClick={() => setPendingGym(null)}
            >
              {teachCopy(locale).switchCancel}
            </button>
          </section>
        </div>
      )}
      {detail && (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/70">
          <section
            className={`max-h-[88vh] overflow-y-auto rounded-t-[28px] bg-surface px-5 pb-8 pt-5 ${sheetClass}`}
          >
            <h2 className="text-[24px] font-semibold">
              {equipmentName(locale, detail)}
            </h2>
            <div className="mt-4 overflow-hidden rounded-[16px]">
              <EquipmentIcon
                id={detail}
                className="aspect-[4/3] w-full object-cover"
                sizes="(min-width: 768px) 640px, calc(100vw - 40px)"
                quality={75}
              />
            </div>
            <p className="mt-4 text-[13px] tracking-[0.12em] text-muted">
              {flow.whatItDoes}
            </p>
            <p className="mt-2 text-[15px]">{guide.hints[detail]}</p>
            <p className="mt-4 text-[13px] tracking-[0.12em] text-muted">
              {guide.usuallyLooks}
            </p>
            {detailExercise && (
              <>
                <p className="mt-4 text-[13px] tracking-[0.12em] text-muted">
                  {flow.trains}
                </p>
                <p className="mt-2 text-[15px] text-muscle">
                  {detailExercise.primaryMuscles
                    .map((id) => muscleName(locale, id))
                    .join(" · ")}
                </p>
              </>
            )}
            <button
              type="button"
              className="mt-6 h-14 w-full rounded-[20px] bg-lime font-semibold text-graphite"
              onClick={() => {
                if (!selected.includes(detail))
                  void persist([...selected, detail]);
                setDetail(null);
              }}
            >
              {guide.yesHas}
            </button>
            <button
              type="button"
              className="mt-3 h-12 w-full text-muted"
              onClick={() => {
                void persist(selected.filter((id) => id !== detail));
                setDetail(null);
              }}
            >
              {flow.dontSee}
            </button>
          </section>
        </div>
      )}
    </main>
  );
}
