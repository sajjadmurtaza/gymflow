import type { DayPart } from "@/services/day";

export function DayArc({ ratio, night }: { ratio: number; night: boolean }) {
  const length = 232;
  const filled = Math.min(1, Math.max(0, ratio)) * length;
  return (
    <div className="relative mx-auto mt-4 h-28 w-56">
      <svg viewBox="0 0 200 110" className="h-full w-full" aria-hidden="true">
        <path d="M16 96 A84 84 0 0 1 184 96" fill="none" stroke="currentColor" strokeOpacity="0.18" strokeWidth="12" strokeLinecap="round" />
        {filled > 0 && (
          <path
            d="M16 96 A84 84 0 0 1 184 96"
            fill="none"
            stroke="var(--color-lime)"
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={`${filled} ${length}`}
          />
        )}
      </svg>
      <div className="absolute inset-x-0 bottom-1 flex justify-center">
        {night ? (
          <DaySky part="night" />
        ) : (
          <svg viewBox="0 0 48 48" className="h-9 w-9" aria-hidden="true">
            <circle cx="24" cy="24" r="22" fill="#3a3214" />
            <path d="M24 8l2.8 8.4H36l-7 5.2 2.6 8.4L24 25.2 16.4 30l2.6-8.4-7-5.2h9.2z" fill="#f6c945" />
          </svg>
        )}
      </div>
    </div>
  );
}

export function DaySky({ part }: { part: DayPart }) {
  if (part === "night") {
    return (
      <svg viewBox="0 0 48 48" className="h-9 w-9 shrink-0" aria-hidden="true">
        <circle cx="24" cy="24" r="22" fill="#1c2433" />
        <path d="M28 14a12 12 0 1 0 8 18 10 10 0 1 1-8-18z" fill="#f4f1e8" />
        <circle cx="16" cy="16" r="1.4" fill="#f4f1e8" />
        <circle cx="14" cy="28" r="1" fill="#f4f1e8" />
      </svg>
    );
  }
  if (part === "evening") {
    return (
      <svg viewBox="0 0 48 48" className="h-9 w-9 shrink-0" aria-hidden="true">
        <circle cx="24" cy="24" r="22" fill="#3a2418" />
        <path d="M6 30h36" stroke="#c47a3a" strokeWidth="2" />
        <circle cx="24" cy="28" r="8" fill="#ffb15a" />
        <path d="M8 34c6 4 10 4 16 0s10-4 16 0v8H8z" fill="#ff8a3d" opacity="0.85" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 48 48" className="h-9 w-9 shrink-0" aria-hidden="true">
      <circle cx="24" cy="24" r="22" fill={part === "afternoon" ? "#3a3214" : "#2e3418"} />
      <circle cx="24" cy="24" r="8" fill="#f6c945" />
      <g stroke="#f6c945" strokeWidth="2.4" strokeLinecap="round">
        <path d="M24 8v6M24 34v6M8 24h6M34 24h6M12.5 12.5l4 4M31.5 31.5l4 4M35.5 12.5l-4 4M16.5 31.5l-4 4" />
      </g>
    </svg>
  );
}
