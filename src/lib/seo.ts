import { htmlLang, isLocale, locales, type Locale } from "@/i18n/locales";

export const PUBLIC_PATHS = ["", "/program", "/exercises", "/progress", "/gym", "/workout"] as const;

export function siteOrigin(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  if (configured) return configured;
  const vercel = process.env.VERCEL_URL;
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

export function localizedUrl(locale: Locale, path: string): string {
  const suffix = path === "" ? "" : path;
  return `${siteOrigin()}/${locale}${suffix}`;
}

export function barePath(pathname: string): string {
  const segment = pathname.split("/")[1] || "";
  if (!isLocale(segment)) return pathname === "/" ? "" : pathname;
  const rest = pathname.slice(segment.length + 1);
  return rest.length > 1 ? rest : "";
}

const OPEN_GRAPH_LOCALE = {
  en: "en_US",
  es: "es_ES",
  fr: "fr_FR",
  de: "de_DE",
  pt: "pt_BR",
  ja: "ja_JP",
  ko: "ko_KR",
  zh: "zh_CN",
  ar: "ar_SA",
  hi: "hi_IN",
  ur: "ur_PK",
} satisfies Record<Locale, string>;

export function openGraphLocale(locale: Locale): string {
  return OPEN_GRAPH_LOCALE[locale];
}

export function documentTitle(
  copy: {
    metaTitle: string;
    gymTitle: string;
    programTitle: string;
    exercisesTitle: string;
    progressTitle: string;
    workoutSession: string;
  },
  path: string,
): string {
  const page = path.startsWith("/gym")
    ? copy.gymTitle
    : path.startsWith("/program")
      ? copy.programTitle
      : path.startsWith("/exercises")
        ? copy.exercisesTitle
        : path.startsWith("/progress")
          ? copy.progressTitle
          : path.startsWith("/workout")
            ? copy.workoutSession
            : "";
  return page ? `${page} · GymFlow` : copy.metaTitle;
}

export function alternatesFor(path: string): Record<string, string> {
  return {
    ...Object.fromEntries(
      locales.map((locale) => [htmlLang(locale), localizedUrl(locale, path)]),
    ),
    "x-default": localizedUrl("en", path),
  };
}

export function sitemapEntries(): { url: string; alternates: Record<string, string> }[] {
  return PUBLIC_PATHS.flatMap((path) =>
    locales.map((locale) => ({
      url: localizedUrl(locale, path),
      alternates: alternatesFor(path),
    })),
  );
}
