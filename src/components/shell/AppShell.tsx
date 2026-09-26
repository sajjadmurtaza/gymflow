"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { localeFromPath, useCopy } from "@/i18n/client";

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

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname() ?? "/";
  const locale = localeFromPath(path);
  const bare = path.replace(new RegExp(`^/${locale}`), "") || "/";
  const hideNav = bare.startsWith("/workout");

  return (
    <div className="mx-auto min-h-screen w-full max-w-[430px] bg-graphite">
      <div className={hideNav ? "pb-8" : "pb-36"}>{children}</div>
      {!hideNav && <BottomNav />}
    </div>
  );
}
