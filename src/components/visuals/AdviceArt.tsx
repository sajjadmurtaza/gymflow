"use client";

export function AdviceArt({ kind }: { kind: "upper" | "lower" | "stack" | "calm" | "week" }) {
  if (kind === "upper") {
    return (
      <svg viewBox="0 0 160 100" className="h-full w-full text-muscle" aria-hidden="true">
        <circle cx="80" cy="22" r="7" fill="currentColor" opacity="0.75" />
        <path d="M80 30 v22" stroke="currentColor" strokeWidth="8" strokeLinecap="round" opacity="0.45" />
        <g className="advice-arm advice-arm-left">
          <path d="M78 34 H46" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
          <circle cx="42" cy="34" r="6" fill="currentColor" />
        </g>
        <g className="advice-arm advice-arm-right">
          <path d="M82 34 H114" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
          <circle cx="118" cy="34" r="6" fill="currentColor" />
        </g>
      </svg>
    );
  }
  if (kind === "lower") {
    return (
      <svg viewBox="0 0 160 100" className="h-full w-full text-muscle" aria-hidden="true">
        <path d="M20 78h120" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity="0.25" />
        <g className="advice-leg advice-leg-left">
          <ellipse cx="46" cy="66" rx="16" ry="8" fill="currentColor" />
        </g>
        <ellipse cx="80" cy="70" rx="16" ry="8" fill="currentColor" opacity="0.35" />
        <g className="advice-leg advice-leg-right">
          <ellipse cx="114" cy="66" rx="16" ry="8" fill="currentColor" opacity="0.7" />
        </g>
      </svg>
    );
  }
  if (kind === "stack") {
    return (
      <svg viewBox="0 0 120 90" className="h-24 w-24 text-ink" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((row) => (
          <rect
            key={row}
            x="28"
            y={14 + row * 14}
            width="64"
            height="10"
            rx="3"
            className={row === 2 ? "text-lime" : "text-muted"}
            fill="currentColor"
            opacity={row === 2 ? 1 : 0.35}
          />
        ))}
      </svg>
    );
  }
  if (kind === "calm") {
    return (
      <svg viewBox="0 0 120 90" className="h-full w-full text-lime" aria-hidden="true">
        <circle className="advice-breath" cx="60" cy="45" r="22" fill="none" stroke="currentColor" strokeWidth="6" />
      </svg>
    );
  }
  return null;
}
