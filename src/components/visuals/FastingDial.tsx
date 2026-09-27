"use client";

export function FastingKey({ fasting, eating }: { fasting: string; eating: string }) {
  return (
    <p className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted">
      <span className="inline-flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-full bg-lime" />
        {fasting}
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-full bg-eat" />
        {eating}
      </span>
    </p>
  );
}

export function FastingDial({
  progress,
  fastingShare,
  phase = "fasting",
  className = "",
}: {
  progress: number;
  fastingShare: number;
  phase?: "fasting" | "eating";
  className?: string;
}) {
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  const fast = Math.min(0.95, Math.max(0.05, fastingShare));
  const amount = Math.min(1, Math.max(0, progress));
  const turn = phase === "eating" ? fast + amount * (1 - fast) : amount * fast;

  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <circle
        cx="60"
        cy="60"
        r={radius}
        fill="none"
        stroke="var(--color-eat)"
        strokeWidth="9"
        strokeDasharray={`${circumference * (1 - fast)} ${circumference * fast}`}
        strokeDashoffset={-(circumference * fast)}
        transform="rotate(-90 60 60)"
      />
      <circle
        cx="60"
        cy="60"
        r={radius}
        fill="none"
        stroke="var(--color-lime)"
        strokeWidth="9"
        strokeDasharray={`${circumference * fast} ${circumference * (1 - fast)}`}
        transform="rotate(-90 60 60)"
      />
      <circle
        className="ring-flow"
        cx="60"
        cy="60"
        r={radius}
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.55"
        strokeWidth="2.5"
        strokeDasharray="8 14"
        strokeLinecap="round"
        transform="rotate(-90 60 60)"
      />
      <g transform={`rotate(${turn * 360} 60 60)`}>
        <path d="M68 10.2 76 14l-8 3.8z" fill="var(--color-ink)" />
        <circle cx="60" cy="14" r="7" fill="var(--color-ink)" />
        <circle cx="60" cy="14" r="3.4" fill={phase === "eating" ? "var(--color-eat)" : "var(--color-lime)"} />
      </g>
    </svg>
  );
}
