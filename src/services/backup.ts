import { db } from "@/db";
import type { UserProfile, WorkoutSession } from "@/types";
import type { WeighIn } from "@/services/weigh";
import {
  saveCompleted,
  saveProfile,
  loadHistory,
  loadProfile,
} from "@/services/storage";
import { loadWeighIns } from "@/services/weigh";

export type TrainingBackup = {
  v: 1;
  at: string;
  profile: Pick<UserProfile, "name" | "weightKg" | "heightCm" | "goal"> | null;
  sessions: WorkoutSession[];
  weighIns: WeighIn[];
};

export async function exportTraining(): Promise<TrainingBackup> {
  const [profile, sessions, weighIns] = await Promise.all([
    loadProfile(),
    loadHistory(),
    loadWeighIns(),
  ]);
  return {
    v: 1,
    at: new Date().toISOString(),
    profile: profile
      ? {
          name: profile.name,
          weightKg: profile.weightKg,
          heightCm: profile.heightCm,
          goal: profile.goal,
        }
      : null,
    sessions,
    weighIns,
  };
}

export function parseBackup(raw: string): TrainingBackup | null {
  try {
    const data = JSON.parse(raw) as TrainingBackup;
    if (
      data?.v !== 1 ||
      !Array.isArray(data.sessions) ||
      !Array.isArray(data.weighIns)
    )
      return null;
    return data;
  } catch {
    return null;
  }
}

export async function importTraining(backup: TrainingBackup): Promise<void> {
  const known = new Set((await loadHistory()).map((row) => row.id));
  for (const session of backup.sessions) {
    if (!session?.id || known.has(session.id) || !session.completedAt) continue;
    await saveCompleted({
      ...session,
      startedAt: new Date(session.startedAt),
      completedAt: new Date(session.completedAt),
    }).catch(() => undefined);
  }
  for (const row of backup.weighIns) {
    if (!row?.day || !(row.kg > 0)) continue;
    await db.weighIns.put({ day: row.day, kg: row.kg });
  }
  const profile = await loadProfile();
  const last = backup.weighIns.at(-1);
  if (profile && last?.kg) {
    await saveProfile({ ...profile, weightKg: last.kg, updatedAt: new Date() });
  } else if (profile && backup.profile?.weightKg) {
    await saveProfile({
      ...profile,
      weightKg: backup.profile.weightKg,
      updatedAt: new Date(),
    });
  }
}

export function sessionsToCsv(sessions: WorkoutSession[]): string {
  const lines = ["date,exercise,set,weight_kg,reps"];
  for (const session of sessions) {
    const day = new Date(session.completedAt ?? session.startedAt).toISOString().slice(0, 10);
    for (const log of session.exercises) {
      log.sets.forEach((set, index) => {
        lines.push(
          `${day},${log.performedExerciseId || log.exerciseId},${index + 1},${set.weightKg},${set.reps}`,
        );
      });
    }
  }
  return lines.join("\n");
}

function saveFile(name: string, body: string, type: string): void {
  const blob = new Blob([body], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

export function downloadBackup(backup: TrainingBackup): void {
  saveFile(`gymflow-${backup.at.slice(0, 10)}.json`, JSON.stringify(backup, null, 2), "application/json");
}

export function downloadCsv(sessions: WorkoutSession[], at = new Date()): void {
  saveFile(`gymflow-${at.toISOString().slice(0, 10)}.csv`, sessionsToCsv(sessions), "text/csv");
}
