import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { EXERCISES } from "@/data/exercises/catalog";
import { dictionaries, type Copy } from "@/i18n/dictionaries";
import { foodCopy } from "@/i18n/foods";
import { flow } from "@/i18n/flow";
import { goalLabel, guide } from "@/i18n/guide";
import {
  allExerciseIds,
  equipmentName,
  exerciseName,
  format,
  localesCovered,
  matchLabel,
  muscleName,
  progressionText,
  t,
} from "@/i18n";
import { adviceCopy } from "@/i18n/advice";
import { lifeCopy } from "@/i18n/lifestyle";
import { progressCopy } from "@/i18n/progress";
import { privacyCopy } from "@/i18n/privacy";
import { routineCopy } from "@/i18n/routine";
import { stateCopy } from "@/i18n/states";
import { localeFlag, localizeDigits, negotiateLocale, locales, textDirection, type Locale } from "@/i18n/locales";

const SHARED = new Set(["workoutUnit"]);

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return walk(full);
    return full.endsWith(".tsx") ? [full] : [];
  });
}

describe("locale negotiation and templates", () => {
  it("picks a supported language from the header", () => {
    expect(negotiateLocale(null)).toBe("en");
    expect(negotiateLocale("")).toBe("en");
    expect(negotiateLocale("zh-CN,en;q=0.8")).toBe("zh");
    expect(negotiateLocale("fr-CA, en")).toBe("fr");
    expect(negotiateLocale("xx,yy")).toBe("en");
    expect(negotiateLocale("ur-PK,en;q=0.8")).toBe("ur");
    expect(textDirection("ur")).toBe("rtl");
    expect(textDirection("ar")).toBe("rtl");
    expect(textDirection("en")).toBe("ltr");
    expect(new Set(locales.map((id) => localeFlag(id))).size).toBe(locales.length);
    expect(localesCovered()).toEqual(locales);
    expect(goalLabel(guide.en, "fat_loss")).toBe("Lose weight");
    expect(goalLabel(guide.en, "muscle_gain")).toBe("Build muscle");
    expect(goalLabel(guide.en, "strength")).toBe("Get stronger");
    expect(goalLabel(guide.en, "endurance")).toBe("Build endurance");
    expect(goalLabel(guide.en, "general_fitness")).toBe("Stay fit");
  });

  it("fills placeholders and leaves unknown ones", () => {
    expect(format("Set {set}", { set: 2 })).toBe("Set 2");
    expect(format("Keep {missing}", {})).toBe("Keep {missing}");
    expect(localizeDigits("en", "4 × 10–15 · 2.5")).toBe("4 × 10–15 · 2.5");
    expect(localizeDigits("ar", 2026)).toBe("٢٠٢٦");
    expect(format("Set {set} · {kg} kg", { set: 4, kg: "12.5" }, "ar")).toBe("Set ٤ · ١٢.٥ kg");
    expect(format("Set {set}", { set: 4 }, "en")).toBe("Set 4");
  });

  it("translates catalog names, muscles, equipment, and progression", () => {
    expect(exerciseName("en", "missing")).toBe("missing");
    expect(muscleName("en", "chest")).toBe("Chest");
    expect(muscleName("en", "not_a_muscle")).toBe("not_a_muscle");
    expect(equipmentName("en", "dumbbell")).toBe("Dumbbells");
    expect(equipmentName("en", "not_equipment")).toBe("not_equipment");
    expect(negotiateLocale(",, en")).toBe("en");
    expect(negotiateLocale("-")).toBe("en");
    expect(progressionText("ja", "progression.decrease")).toBe(t("ja", "progressionDecrease"));
    expect(progressionText("ja", "progression.hold")).toContain("");
    expect(progressionText("ja", "progression.increase").length).toBeGreaterThan(0);
    expect(progressionText("ja", "progression.build").length).toBeGreaterThan(0);
    expect(progressionText("ja", "other")).toBe("other");
    expect(t("es", "muscles")).toBe(dictionaries.en.muscles);
    expect(matchLabel("de", 90)).toBe(t("de", "swapExcellent"));
    expect(matchLabel("de", 70)).toBe(t("de", "swapClose"));
    expect(matchLabel("de", 50)).toBe(t("de", "swapAlternative"));
    expect(matchLabel("de", 40)).toBe(t("de", "swapPartial"));
    for (const id of allExerciseIds()) {
      for (const locale of locales) {
        expect(exerciseName(locale, id).length).toBeGreaterThan(0);
      }
    }
    expect(allExerciseIds()).toEqual(EXERCISES.map((exercise) => exercise.id));
  });
});

describe("every locale has its own copy", () => {
  const stringKeys = Object.keys(dictionaries.en).filter((key) => typeof dictionaries.en[key as keyof Copy] === "string");

  it("does not leave English sentences in other languages", () => {
    const same: string[] = [];
    for (const locale of locales) {
      if (locale === "en") continue;
      for (const key of stringKeys) {
        if (SHARED.has(key)) continue;
        const local = dictionaries[locale][key as keyof Copy];
        const english = dictionaries.en[key as keyof Copy];
        if (local === english) same.push(`${locale}.${key}`);
      }
      for (const key of Object.keys(dictionaries.en.muscles)) {
        const id = key as keyof typeof dictionaries.en.muscles;
        if (dictionaries[locale].muscles[id] === dictionaries.en.muscles[id]) same.push(`${locale}.muscle.${key}`);
      }
      for (const key of Object.keys(dictionaries.en.equipment)) {
        const id = key as keyof typeof dictionaries.en.equipment;
        if (dictionaries[locale].equipment[id] === dictionaries.en.equipment[id]) same.push(`${locale}.equipment.${key}`);
      }
      for (const key of Object.keys(flow.en)) {
        const id = key as keyof typeof flow.en;
        if (flow[locale][id] === flow.en[id]) same.push(`${locale}.flow.${key}`);
      }
      for (const key of Object.keys(guide.en)) {
        if (key === "languageName" || key === "hints") continue;
        const id = key as Exclude<keyof typeof guide.en, "languageName" | "hints">;
        if (typeof guide.en[id] === "string" && guide[locale][id] === guide.en[id]) same.push(`${locale}.guide.${key}`);
      }
      for (const [name, pack] of [
        ["advice", adviceCopy(locale)],
        ["life", lifeCopy(locale)],
        ["progress", progressCopy(locale)],
        ["privacy", privacyCopy[locale]],
        ["food", foodCopy(locale)],
        ["states", stateCopy(locale)],
        ["routine", routineCopy[locale]],
      ] as const) {
        const englishPack =
          name === "advice"
            ? adviceCopy("en")
            : name === "life"
              ? lifeCopy("en")
              : name === "progress"
                ? progressCopy("en")
                : name === "privacy"
                  ? privacyCopy.en
                : name === "food"
                  ? foodCopy("en")
                  : name === "routine"
                  ? routineCopy.en
                  : stateCopy("en");
        for (const [key, value] of Object.entries(pack)) {
          if (typeof value === "string" && value === englishPack[key as keyof typeof englishPack]) same.push(`${locale}.${name}.${key}`);
        }
      }
    }
    expect(same).toEqual([]);
  });

  it("keeps interface copy out of component source", () => {
    const root = path.resolve(__dirname, "..");
    const files = [...walk(path.join(root, "app")), ...walk(path.join(root, "components"))];
    const hardcoded = files.flatMap((file) => {
      const source = readFileSync(file, "utf8");
      return source.split("\n").flatMap((line) => {
        const hits = line.match(/(?<![=\w])>\s*[A-Za-z][^<>{}]*[A-Za-z]\s*</g) ?? [];
        return hits.map((hit) => `${path.relative(root, file)} ${hit.trim()}`);
      });
    });
    expect(hardcoded).toEqual([]);
  });
});

export type { Locale };
