"use client";

import Link from "next/link";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { localeFromPath, useCopy } from "@/i18n/client";
import { loadProfile } from "@/services/storage";

export function applyFeel(feel: "woman" | "man" | undefined) {
  if (feel) document.documentElement.dataset.feel = feel;
  else delete document.documentElement.dataset.feel;
}

const TABS = [
  { href: "/", key: "navToday", icon: "today" },
  { href: "/program", key: "navProgram", icon: "plan" },
  { href: "/exercises", key: "navExercises", icon: "explore" },
  { href: "/progress", key: "navProgress", icon: "progress" },
  { href: "/gym", key: "navGym", icon: "gym" },
] as const;

function TabIcon({ name }: { name: (typeof TABS)[number]["icon"] }) {
  const props = {
    viewBox: "0 0 24 24",
    className: "h-5 w-5",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };
  if (name === "today") {
    return (
      <svg {...props}>
        <circle cx="12" cy="12" r="3.5" />
        <path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M18.4 5.6l-1.6 1.6M7.2 16.8l-1.6 1.6" />
      </svg>
    );
  }
  if (name === "plan") {
    return (
      <svg {...props}>
        <rect x="4.5" y="5" width="15" height="15" rx="2" />
        <path d="M8 3.5v3M16 3.5v3M4.5 10h15" />
      </svg>
    );
  }
  if (name === "explore") {
    return (
      <svg {...props}>
        <circle cx="12" cy="12" r="8" />
        <path d="m14.8 9.2-1.7 4.6-4.6 1.7 1.7-4.6 4.6-1.7z" />
      </svg>
    );
  }
  if (name === "progress") {
    return (
      <svg {...props}>
        <path d="M4 19h16M7 16V9M12 16V6M17 16v-5" />
      </svg>
    );
  }
  return (
    <svg {...props}>
      <path d="M6.5 9v6M17.5 9v6M3.5 10.5v3M20.5 10.5v3M6.5 12h11" />
    </svg>
  );
}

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
                className={`flex min-h-14 flex-col items-center justify-center gap-1 text-[11px] ${
                  active ? "text-lime" : "text-muted"
                }`}
              >
                <TabIcon name={tab.icon} />
                {copy[tab.key]}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function SettingsGear() {
  const { flow, href } = useCopy();
  return (
    <Link href={href("/settings")} aria-label={flow.settings} className="flex h-11 w-11 shrink-0 items-center justify-center text-muted">
      <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
        <path
          fill="currentColor"
          d="M19.14 12.94c.04-.31.06-.63.06-.94s-.02-.63-.06-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96a7.2 7.2 0 0 0-1.63-.94l-.36-2.54a.48.48 0 0 0-.48-.41h-3.84a.48.48 0 0 0-.48.41l-.36 2.54c-.59.24-1.13.56-1.63.94l-2.39-.96a.49.49 0 0 0-.59.22L2.71 8.87a.48.48 0 0 0 .12.61l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.04.7 1.63.94l.36 2.54c.05.24.26.41.48.41h3.84c.24 0 .44-.17.48-.41l.36-2.54c.59-.24 1.13-.56 1.63-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32a.49.49 0 0 0-.12-.61l-2.03-1.58zM12 15.6A3.6 3.6 0 1 1 12 8.4a3.6 3.6 0 0 1 0 7.2z"
        />
      </svg>
    </Link>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname() ?? "/";
  const locale = localeFromPath(path);
  const bare = path.replace(new RegExp(`^/${locale}`), "") || "/";
  const hideNav = bare.startsWith("/workout");
  const gearInHeader = bare === "/";

  useEffect(() => {
    void loadProfile().then((profile) => applyFeel(profile?.feel));
  }, []);

  return (
    <div className="relative mx-auto min-h-screen w-full max-w-[430px] bg-graphite">
      <div className={hideNav ? "pb-8" : "pb-36"}>
        {!hideNav && bare !== "/settings" && !gearInHeader && (
          <div className="absolute end-2 top-1 z-20">
            <SettingsGear />
          </div>
        )}
        {children}
      </div>
      {!hideNav && <BottomNav />}
    </div>
  );
}
