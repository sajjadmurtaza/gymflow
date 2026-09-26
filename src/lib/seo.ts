import { locales, type Locale } from "@/i18n/locales";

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

export function alternatesFor(path: string): Record<string, string> {
  return Object.fromEntries(locales.map((locale) => [locale, localizedUrl(locale, path)]));
}

export function sitemapEntries(): { url: string; alternates: Record<string, string> }[] {
  return PUBLIC_PATHS.flatMap((path) =>
    locales.map((locale) => ({
      url: localizedUrl(locale, path),
      alternates: alternatesFor(path),
    })),
  );
}
