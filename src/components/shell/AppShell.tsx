"use client";

import Link from "next/link";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { prefixedPath, localeFromPath, useCopy } from "@/i18n/client";
import { isLocale, locales } from "@/i18n/locales";
import { loadProfile } from "@/services/storage";

export function applyFeel(feel: "woman" | "man" | undefined) {
  if (feel) document.documentElement.dataset.feel = feel;
  else delete document.documentElement.dataset.feel;
}

const TABS = [
  { href: "/", key: "navToday" },
  { href: "/program", key: "navProgram" },
  { href: "/exercises", key: "navExercises" },
  { href: "/progress", key: "navProgress" },
  { href: "/gym", key: "navGym" },
] as const;

export function BottomNav() {
  const path = usePathname() ?? "/";
  const { copy, href, locale } = useCopy();
  const bare = path.replace(new RegExp(`^/${locale}`), "") || "/";

  return (
    <nav className="fixed bottom-0 left-1/2 z-30 w-full max-w-[430px] -translate-x-1/2 border-t border-line bg-graphite/95 px-2 pb-[max(12px,env(safe-area-inset-bottom))] pt-2 backdrop-blur">
      <ul className="grid grid-cols-5">
        {TABS.map((tab) => {
          const active = bare === tab.href;
          return (
            <li key={tab.href}>
              <Link
                href={href(tab.href)}
                className={`flex min-h-12 flex-col items-center justify-center gap-1 text-[11px] ${
                  active ? "text-lime" : "text-muted"
                }`}
              >
                {copy[tab.key]}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function LanguageSwitch({ bare }: { bare: string }) {
  const router = useRouter();
  const { copy, guide, locale } = useCopy();
  return (
    <label className="flex items-center justify-end gap-2 px-5 pt-4">
      <span className="text-[13px] text-muted">{copy.language}</span>
      <select
        value={locale}
        aria-label={copy.language}
        onChange={(event) => {
          const next = event.target.value;
          if (!isLocale(next) || next === locale) return;
          router.push(prefixedPath(next, bare));
        }}
        className="h-11 min-w-28 rounded-[14px] bg-surface px-3 text-[15px] text-ink"
      >
        {locales.map((id) => (
          <option key={id} value={id}>
            {guide.languageName[id]}
          </option>
        ))}
      </select>
    </label>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname() ?? "/";
  const locale = localeFromPath(path);
  const bare = path.replace(new RegExp(`^/${locale}`), "") || "/";
  const hideNav = bare.startsWith("/workout");

  useEffect(() => {
    void loadProfile().then((profile) => applyFeel(profile?.feel));
  }, []);

  return (
    <div className="mx-auto min-h-screen w-full max-w-[430px] bg-graphite">
      <div className={hideNav ? "pb-8" : "pb-36"}>
        {!hideNav && <LanguageSwitch bare={bare} />}
        {children}
      </div>
      {!hideNav && <BottomNav />}
    </div>
  );
}
