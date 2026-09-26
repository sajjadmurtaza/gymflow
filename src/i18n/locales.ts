export const locales = [
  "en",
  "es",
  "fr",
  "de",
  "pt",
  "ja",
  "ko",
  "zh",
  "ar",
  "hi",
] as const;

export type Locale = (typeof locales)[number];

export function isLocale(value: string | null | undefined): value is Locale {
  return locales.includes(value as Locale);
}

export function negotiateLocale(header: string | null): Locale {
  if (!header) return "en";
  const tags = header
    .split(",")
    .map((part) => part.split(";")[0]?.trim().toLowerCase() ?? "")
    .filter(Boolean);

  for (const tag of tags) {
    const base = tag.split("-")[0] ?? tag;
    if (base === "zh") return "zh";
    if (isLocale(base)) return base;
  }
  return "en";
}
