"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/", label: "Today", icon: "⌂" },
  { href: "/program", label: "Program", icon: "▦" },
  { href: "/exercises", label: "Exercises", icon: "◎" },
  { href: "/progress", label: "Progress", icon: "↗" },
  { href: "/gym", label: "Gym", icon: "○" },
];

export function BottomNav() {
  const path = usePathname();

  return (
    <nav className="fixed bottom-0 left-1/2 z-30 w-full max-w-[430px] -translate-x-1/2 border-t border-line bg-graphite/95 px-2 pb-[max(12px,env(safe-area-inset-bottom))] pt-2 backdrop-blur">
      <ul className="grid grid-cols-5">
        {TABS.map((tab) => {
          const active = path === tab.href;
          return (
            <li key={tab.href}>
              <Link
                href={tab.href}
                className={`flex min-h-12 flex-col items-center justify-center gap-1 text-[11px] ${
                  active ? "text-lime" : "text-muted"
                }`}
              >
                <span className="text-base leading-none">{tab.icon}</span>
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const hideNav = path.startsWith("/workout");

  return (
    <div className="mx-auto min-h-screen w-full max-w-[430px] bg-graphite">
      <div className={hideNav ? "" : "pb-36"}>{children}</div>
      {!hideNav && <BottomNav />}
    </div>
  );
}
