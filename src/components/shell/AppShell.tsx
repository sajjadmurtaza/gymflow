"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { azkarUnlockedFor } from "@/data/muslim-names";
import { localeFromPath, useCopy } from "@/i18n/client";
import { localizeDigits, textDirection } from "@/i18n/locales";
import { FaithPrompt } from "@/components/shell/FaithPrompt";
import { PrivacyLockScreen } from "@/components/shell/PrivacyLock";
import { privacyStatus } from "@/services/privacy-lock";
import { onSaved } from "@/services/saved";
import { loadProfile } from "@/services/storage";
import { Icon } from "@/components/ui/chrome";
import type { UserProfile } from "@/types";

export function applyFeel(feel: "woman" | "man" | undefined) {
  if (feel) document.documentElement.dataset.feel = feel;
  else delete document.documentElement.dataset.feel;
}

const BASE_TABS = [
  { href: "/", key: "navToday", icon: "today" },
  { href: "/program", key: "navProgram", icon: "plan" },
  { href: "/exercises", key: "navExercises", icon: "explore" },
  { href: "/progress", key: "navProgress", icon: "progress" },
  { href: "/gym", key: "navGym", icon: "gym" },
] as const;

const AZKAR_TAB = { href: "/azkar", key: "navAzkar", icon: "azkar" } as const;

type Tab = (typeof BASE_TABS)[number] | typeof AZKAR_TAB;

const frameClass = "w-full max-w-[430px] md:max-w-[760px] lg:max-w-[1040px] xl:max-w-[1180px]";
const sheetClass = "w-full max-w-[430px] md:max-w-[640px]";
const barClass = "w-full max-w-[430px] md:max-w-[760px] lg:max-w-[880px]";

export { sheetClass, barClass };

function TabIcon({ name }: { name: Tab["icon"] }) {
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
  if (name === "azkar") {
    return (
      <svg {...props}>
        <path d="M12 3.5c3.2 1.4 5.5 4.6 5.5 8.4A7.5 7.5 0 0 1 4.8 15.2 6.2 6.2 0 0 0 12 3.5z" />
        <path d="M17.2 5.2 18 6.8l1.6.8-1.6.8-.8 1.6-.8-1.6-1.6-.8 1.6-.8z" />
      </svg>
    );
  }
  return (
    <svg {...props}>
      <path d="M6.5 9v6M17.5 9v6M3.5 10.5v3M20.5 10.5v3M6.5 12h11" />
    </svg>
  );
}

function useNavTabs(): Tab[] {
  const [showAzkar, setShowAzkar] = useState(false);
  useEffect(() => {
    const refresh = () => void loadProfile().then((profile) => setShowAzkar(azkarUnlockedFor(profile)));
    refresh();
    return onSaved(refresh);
  }, []);
  return useMemo(() => (showAzkar ? [...BASE_TABS.slice(0, 1), AZKAR_TAB, ...BASE_TABS.slice(1)] : [...BASE_TABS]), [showAzkar]);
}

export function BottomNav() {
  const path = usePathname() ?? "/";
  const { copy, href, locale } = useCopy();
  const bare = path.replace(new RegExp(`^/${locale}`), "") || "/";
  const tabs = useNavTabs();

  return (
    <nav className="z-30 w-full shrink-0 border-t border-line bg-graphite/95 px-2 pb-[max(12px,env(safe-area-inset-bottom))] pt-2 backdrop-blur lg:hidden">
      <ul className={`grid ${tabs.length > 5 ? "grid-cols-6" : "grid-cols-5"}`}>
        {tabs.map((tab) => {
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

const TOP_LEVEL = new Set(["/", "/program", "/exercises", "/progress", "/gym", "/azkar", "/settings"]);

export function SettingsGear() {
  const { flow, href } = useCopy();
  return (
    <Link href={href("/settings")} aria-label={flow.settings} className="flex h-8 w-8 shrink-0 items-center justify-center text-muted">
      <Icon name="settings" className="h-4 w-4" />
    </Link>
  );
}

function BackControl() {
  const router = useRouter();
  const { flow, href } = useCopy();
  return (
    <button
      type="button"
      aria-label={flow.back}
      onClick={() => {
        if (window.history.length > 1) router.back();
        else router.push(href("/"));
      }}
      className="flex h-11 w-11 shrink-0 items-center justify-center text-muted"
    >
      <Icon name="back" />
    </button>
  );
}

function SideNav() {
  const path = usePathname() ?? "/";
  const { copy, href, locale } = useCopy();
  const bare = path.replace(new RegExp(`^/${locale}`), "") || "/";
  const tabs = useNavTabs();

  return (
    <nav className="hidden h-full min-h-0 w-[220px] shrink-0 flex-col gap-1 overflow-y-auto border-e border-line px-3 py-6 lg:flex">
      {tabs.map((tab) => {
        const active = bare === tab.href;
        return (
          <Link
            key={tab.href}
            href={href(tab.href)}
            className={`flex h-12 items-center gap-3 rounded-[14px] px-3 text-[15px] ${active ? "bg-surface text-lime" : "text-muted"}`}
          >
            <TabIcon name={tab.icon} />
            {copy[tab.key]}
          </Link>
        );
      })}
    </nav>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname() ?? "/";
  const locale = localeFromPath(path);
  const bare = path.replace(new RegExp(`^/${locale}`), "") || "/";
  const hideNav = bare.startsWith("/workout");
  const topLevel = TOP_LEVEL.has(bare);
  const [gate, setGate] = useState<"checking" | "open" | "locked">("checking");
  const [faithProfile, setFaithProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    const refresh = () => void loadProfile().then((profile) => setFaithProfile(profile ?? null));
    refresh();
    return onSaved(refresh);
  }, []);

  useLayoutEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = textDirection(locale);
  }, [locale]);

  useLayoutEffect(() => {
    if (locale !== "ar") return;
    const skip = new Set(["INPUT", "TEXTAREA", "SCRIPT", "STYLE"]);
    function paint(node: Text) {
      const parent = node.parentElement;
      if (!parent || skip.has(parent.tagName)) return;
      const next = localizeDigits("ar", node.data);
      if (next !== node.data) node.data = next;
    }
    function walk(node: Node) {
      if (node instanceof Text) paint(node);
      else node.childNodes.forEach(walk);
    }
    walk(document.body);
    const observer = new MutationObserver((records) => {
      for (const record of records) {
        if (record.type === "characterData" && record.target instanceof Text) paint(record.target);
        record.addedNodes.forEach(walk);
      }
    });
    observer.observe(document.body, { subtree: true, childList: true, characterData: true });
    return () => observer.disconnect();
  }, [locale]);

  useEffect(() => {
    void privacyStatus().then((status) => {
      if (status === "locked") {
        setGate("locked");
        return;
      }
      setGate("open");
      void loadProfile().then((profile) => applyFeel(profile?.feel));
    });
  }, []);

  useEffect(() => {
    const inField = (target: EventTarget | null) => target instanceof Element && Boolean(target.closest("input, textarea, select"));
    const block = (event: Event) => {
      if (inField(event.target)) return;
      event.preventDefault();
    };
    const blockKeys = (event: KeyboardEvent) => {
      if (inField(event.target)) return;
      const key = event.key.toLowerCase();
      const meta = event.metaKey || event.ctrlKey;
      const inspect =
        key === "f12" ||
        (meta && event.shiftKey && (key === "i" || key === "j" || key === "c")) ||
        (meta && event.altKey && (key === "i" || key === "j" || key === "u")) ||
        (meta && key === "u");
      const copy = meta && (key === "a" || key === "c" || key === "x");
      if (inspect || copy) event.preventDefault();
    };
    document.addEventListener("contextmenu", block);
    document.addEventListener("selectstart", block);
    document.addEventListener("copy", block);
    document.addEventListener("cut", block);
    document.addEventListener("dragstart", block);
    document.addEventListener("keydown", blockKeys);
    return () => {
      document.removeEventListener("contextmenu", block);
      document.removeEventListener("selectstart", block);
      document.removeEventListener("copy", block);
      document.removeEventListener("cut", block);
      document.removeEventListener("dragstart", block);
      document.removeEventListener("keydown", blockKeys);
    };
  }, []);

  const showChrome = gate === "open" && !hideNav;
  return (
    <div className={`mx-auto flex h-dvh w-full flex-col overflow-hidden bg-graphite ${hideNav ? "max-w-[430px] md:max-w-[760px] lg:max-w-[880px]" : frameClass}`}>
      <div className="flex min-h-0 flex-1 lg:flex-row">
        {showChrome && <SideNav />}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          {showChrome && (
            <div className={`flex min-h-12 shrink-0 items-center bg-graphite px-3 pt-[env(safe-area-inset-top)] ${topLevel ? "justify-end" : "justify-start"}`}>
              {topLevel ? <SettingsGear /> : <BackControl />}
            </div>
          )}
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain">
            {gate === "locked" ? (
              <PrivacyLockScreen
                onOpen={() => {
                  setGate("open");
                  void loadProfile().then((profile) => applyFeel(profile?.feel));
                }}
              />
            ) : gate === "open" ? (
              children
            ) : null}
          </div>
        </div>
      </div>
      {showChrome && <BottomNav />}
      {gate === "open" ? <FaithPrompt profile={faithProfile} onResolved={setFaithProfile} /> : null}
    </div>
  );
}
