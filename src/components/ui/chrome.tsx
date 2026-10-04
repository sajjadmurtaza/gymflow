const STROKE = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true as const,
};

export function Icon({ name, className = "h-5 w-5" }: { name: "settings" | "back" | "globe" | "check" | "chevron"; className?: string }) {
  if (name === "check") {
    return (
      <svg {...STROKE} className={className}>
        <path d="M5 12.5 9.2 17 19 7" />
      </svg>
    );
  }
  if (name === "back") {
    return (
      <svg {...STROKE} className={className}>
        <path d="M14.5 6.5 8.5 12l6 5.5" />
      </svg>
    );
  }
  if (name === "chevron") {
    return (
      <svg {...STROKE} className={className}>
        <path d="M4.5 8.5 12 16l7.5-7.5" />
      </svg>
    );
  }
  if (name === "globe") {
    return (
      <svg {...STROKE} className={className}>
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18" />
        <path d="M12 3c2.5 2.8 3.8 5.8 3.8 9s-1.3 6.2-3.8 9c-2.5-2.8-3.8-5.8-3.8-9S9.5 5.8 12 3z" />
      </svg>
    );
  }
  return (
    <svg {...STROKE} className={className}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.82-.33 1.7 1.7 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1.11-1.51 1.7 1.7 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.68 15a1.7 1.7 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.68a1.7 1.7 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.7 1.7 0 0 0 1 1.51 1.7 1.7 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.4 9a1.7 1.7 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1z" />
    </svg>
  );
}

/** Selected options stay dark, with a lime edge. Solid lime is reserved for the main action. */
export function choiceClass(on: boolean): string {
  return on ? "bg-surface text-lime ring-1 ring-lime" : "bg-surface text-ink";
}

export function PageHeader({ eyebrow, title, subtitle }: { eyebrow?: string; title: string; subtitle?: string }) {
  return (
    <header>
      {eyebrow ? <p className="text-[12px] font-medium uppercase tracking-[0.18em] text-lime">{eyebrow}</p> : null}
      <h1 className={`${eyebrow ? "mt-2" : ""} text-[32px] font-semibold leading-none`}>{title}</h1>
      {subtitle ? <p className="mt-3 text-[15px] text-muted">{subtitle}</p> : null}
    </header>
  );
}

export function Toggle({ on }: { on: boolean }) {
  return (
    <span
      className={`relative h-7 w-12 shrink-0 rounded-full ${on ? "bg-lime" : "bg-elevated"}`}
      aria-hidden
    >
      <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-graphite motion-safe:transition-transform motion-safe:duration-150 ${on ? "start-5" : "start-0.5"}`} />
    </span>
  );
}
