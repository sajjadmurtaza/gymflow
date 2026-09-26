"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { EquipmentId } from "@/types";

const STORAGE_KEY = "gymflow-gym-equipment";

const EQUIPMENT_GROUPS: { label: string; items: { id: EquipmentId; name: string }[] }[] = [
  {
    label: "Free Weights",
    items: [
      { id: "barbell", name: "Barbell" },
      { id: "dumbbell", name: "Dumbbells" },
      { id: "kettlebell", name: "Kettlebell" },
      { id: "bench", name: "Adjustable Bench" },
    ],
  },
  {
    label: "Cable & Machines",
    items: [
      { id: "cable_station", name: "Cable Station" },
      { id: "smith_machine", name: "Smith Machine" },
      { id: "chest_press_machine", name: "Chest Press Machine" },
      { id: "shoulder_press_machine", name: "Shoulder Press Machine" },
      { id: "pec_deck", name: "Pec Deck" },
      { id: "lat_pulldown", name: "Lat Pulldown" },
      { id: "seated_row", name: "Seated Row" },
      { id: "preacher_curl", name: "Preacher Curl" },
    ],
  },
  {
    label: "Leg Machines",
    items: [
      { id: "leg_press", name: "Leg Press" },
      { id: "hack_squat", name: "Hack Squat" },
      { id: "leg_extension", name: "Leg Extension" },
      { id: "leg_curl", name: "Leg Curl" },
    ],
  },
  {
    label: "Bodyweight",
    items: [
      { id: "pull_up_bar", name: "Pull-Up Bar" },
      { id: "dip_bar", name: "Dip Bar" },
      { id: "bodyweight", name: "Bodyweight only" },
    ],
  },
];

export default function GymPage() {
  const router = useRouter();
  const [selected, setSelected] = useState<Set<EquipmentId>>(new Set());
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    try {
      const ids = JSON.parse(raw) as EquipmentId[];
      setSelected(new Set(ids));
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...selected]));
    setSaved(true);
    window.setTimeout(() => router.push("/"), 600);
  }

  function toggle(id: EquipmentId) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <main className="min-h-screen px-0 pb-32 pt-4">
      <header className="px-6 pt-12 pb-6">
        <Link href="/" className="text-[15px] text-muted">
          ‹
        </Link>
        <h2 className="mt-3 text-[32px] font-semibold">My Gym</h2>
        <p className="mt-1 text-[15px] text-muted">
          Select the equipment available to you
        </p>
      </header>

      <div className="px-6 space-y-6">
        {EQUIPMENT_GROUPS.map((group) => (
          <section key={group.label}>
            <p className="mb-3 text-[13px] font-medium tracking-[0.14em] text-muted">
              {group.label}
            </p>
            <div className="grid grid-cols-2 gap-2">
              {group.items.map((item) => {
                const active = selected.has(item.id);
                return (
                  <button
                    key={item.id}
                    onClick={() => toggle(item.id)}
                    className={`min-h-16 rounded-[14px] p-4 text-left text-[15px] font-medium ${
                      active ? "bg-lime text-graphite" : "bg-surface text-ink"
                    }`}
                  >
                    <span className="mr-2">{active ? "✓" : "+"}</span>
                    {item.name}
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {selected.size > 0 && (
        <div className="fixed bottom-8 left-0 right-0 px-6">
          <button
            type="button"
            onClick={save}
            className="h-14 w-full rounded-[20px] bg-lime text-[17px] font-semibold text-graphite"
          >
            {saved ? "Saved" : `Save Gym Profile (${selected.size} items)`}
          </button>
        </div>
      )}
    </main>
  );
}
