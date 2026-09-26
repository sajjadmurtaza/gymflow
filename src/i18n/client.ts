"use client";

import { usePathname } from "next/navigation";
import { dictionaries } from "./dictionaries";
import { flow } from "./flow";
import { guide } from "./guide";
import { isLocale, type Locale } from "./locales";

export function localeFromPath(pathname: string): Locale {
  const segment = pathname.split("/")[1] ?? "";
  return isLocale(segment) ? segment : "en";
}

export function prefixedPath(locale: Locale, path: string): string {
  if (path === "/") return `/${locale}`;
  return `/${locale}${path}`;
}

export function useLocale(): Locale {
  return localeFromPath(usePathname() ?? "/");
}

export function useCopy() {
  const locale = useLocale();
  return {
    locale,
    copy: dictionaries[locale],
    guide: guide[locale],
    flow: flow[locale],
    href: (path: string) => prefixedPath(locale, path),
  };
}
