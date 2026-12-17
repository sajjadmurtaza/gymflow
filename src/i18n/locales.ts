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
  "ur",
] as const;

export type Locale = (typeof locales)[number];

const LOCALE_FLAG: Record<Locale, string> = {
  en: "🇬🇧",
  es: "🇪🇸",
  fr: "🇫🇷",
  de: "🇩🇪",
  pt: "🇵🇹",
  ja: "🇯🇵",
  ko: "🇰🇷",
  zh: "🇨🇳",
  ar: "🇸🇦",
  hi: "🇮🇳",
  ur: "🇵🇰",
};

const RTL = new Set<string>(["ar", "ur"]);

export function textDirection(locale: string): "rtl" | "ltr" {
  return RTL.has(locale) ? "rtl" : "ltr";
}

const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

/** Arabic uses ٠–٩. Other languages keep 0–9. */
export function localizeDigits(locale: string, value: string | number): string {
  const text = String(value);
  if (locale !== "ar") return text;
  return text.replace(/[0-9]/g, (digit) => ARABIC_DIGITS[digit.charCodeAt(0) - 48]!);
}

export function localeFlag(locale: Locale): string {
  return LOCALE_FLAG[locale];
}

export function isLocale(value: string | null | undefined): value is Locale {
  return locales.includes(value as Locale);
}

/** BCP 47 for `<html lang>` / hreflang keys. Path prefix stays bare `zh`. */
export function htmlLang(locale: Locale): string {
  return locale === "zh" ? "zh-Hans" : locale;
}

export function negotiateLocale(header: string | null): Locale {
  if (!header) return "en";
  const tags = header
    .split(",")
    .map((part) => part.replace(/;.*$/, "").trim().toLowerCase())
    .filter(Boolean);

  for (const tag of tags) {
    const base = tag.split("-")[0] || tag;
    if (base === "zh") return "zh";
    if (isLocale(base)) return base;
  }
  return "en";
}
