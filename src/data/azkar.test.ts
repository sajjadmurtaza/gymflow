import { describe, expect, it } from "vitest";
import {
  AZKAR,
  AZKAR_CATEGORIES,
  azkarFor,
  azkarMeaning,
  duplicateArabicIds,
  normalizeArabic,
  searchAzkar,
  wordsFor,
} from "@/data/azkar";

describe("azkar catalog", () => {
  it("keeps every id unique and avoids duplicate Arabic bodies", () => {
    const ids = AZKAR.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(duplicateArabicIds()).toEqual([]);
  });

  it("covers every category with a natural reading order", () => {
    for (const category of AZKAR_CATEGORIES) {
      expect(azkarFor(category).length).toBeGreaterThan(0);
    }
    expect(azkarFor("all").length).toBe(AZKAR.length);
    expect(azkarFor("evening")[0]?.id).toBe("evening-open");
    expect(azkarFor("morning")[0]?.id).toBe("morning-open");
    expect(azkarFor("namaz")[0]?.id).toBe("namaz-istighfar-three");
    expect(AZKAR.filter((item) => item.id.includes("sayyid")).length).toBe(1);
    expect(AZKAR.filter((item) => item.id.includes("janazah")).length).toBe(1);
  });

  it("ships authenticity, when-to-read, Urdu, and a phrase sheet for every line", () => {
    const grades = new Set(["quran", "sahih", "hasan", "athar", "general"]);
    for (const item of AZKAR) {
      expect(grades.has(item.authenticity)).toBe(true);
      expect(item.whenEn.trim().length).toBeGreaterThan(2);
      expect(item.whenUr.trim().length).toBeGreaterThan(2);
      expect(item.meaningUr.trim().length).toBeGreaterThan(8);
      expect(azkarMeaning(item, "ur")).toBe(item.meaningUr);
      expect(azkarMeaning(item, "en")).toBe(item.meaning);
      if (item.times == null && item.authenticity === "general") {
        expect(item.countNoteUr?.length ?? 0).toBeGreaterThan(4);
      }
      const words = wordsFor(item.id);
      expect(words?.length).toBeGreaterThan(0);
      for (const word of words ?? []) {
        expect(word.parts.length).toBeGreaterThan(0);
        for (const part of word.parts) {
          expect(part.ar.trim()).not.toBe("");
          expect(part.rom.trim()).not.toBe("");
          expect(part.ur.trim()).not.toBe("");
        }
      }
    }
  });

  it("keeps example duas in natural Pakistani Urdu with verified sources", () => {
    const help = AZKAR.find((item) => item.id === "tahajjud-a-inni");
    expect(help?.meaningUr).toContain("میری مدد فرما");
    expect(help?.source).toContain("1522");
    const heart = AZKAR.find((item) => item.id === "tahajjud-muqallib");
    expect(heart?.meaningUr).toContain("پھیرنے والے");
    expect(heart?.meaningUr).not.toContain("گھمانے");
    expect(heart?.source).toContain("2140");
  });

  it("finds items by English, Urdu, Roman, or aliases without inventing matches", () => {
    expect(searchAzkar("janazah").map((item) => item.id)).toContain("janazah-adult");
    expect(searchAzkar("جنازہ").map((item) => item.id)).toContain("janazah-adult");
    expect(searchAzkar("astaghfirullah").length).toBeGreaterThan(0);
    expect(searchAzkar("استغفار").length).toBeGreaterThan(0);
    expect(searchAzkar("rizq").length).toBeGreaterThan(0);
    expect(searchAzkar("dajjal").length).toBeGreaterThan(0);
    expect(searchAzkar("qunut").length).toBeGreaterThan(0);
    expect(searchAzkar("xyz-no-match-ever")).toEqual([]);
    expect(normalizeArabic("سُبْحَانَ اللَّهِ")).toBe(normalizeArabic("سبحان الله"));
  });

  it("does not include the weak Duha rizq or Musabbib wazifa texts", () => {
    const blob = AZKAR.map((item) => item.arabic + item.transliteration).join(" ");
    expect(blob.toLowerCase()).not.toContain("musabbib");
    expect(blob.toLowerCase()).not.toContain("bihaqqi");
    expect(blob).not.toContain("يَا مُسَبِّبَ");
  });
});
