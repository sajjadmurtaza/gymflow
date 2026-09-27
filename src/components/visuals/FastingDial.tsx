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
  percent,
  className = "",
}: {
  progress: number;
  fastingShare: number;
  phase?: "fasting" | "eating";
  percent?: number;
  className?: string;
}) {
  const radius = 42;
  const width = 16;
  const circumference = 2 * Math.PI * radius;
  const fast = Math.min(0.95, Math.max(0.05, fastingShare));
  const amount = Math.min(1, Math.max(0, progress));
  const turn = phase === "eating" ? fast + amount * (1 - fast) : amount * fast;
  const head = phase === "eating" ? "var(--color-eat)" : "var(--color-lime)";

  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <circle
        cx="60"
        cy="60"
        r={radius}
        fill="none"
        stroke="var(--color-eat)"
        strokeWidth={width}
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
        strokeWidth={width}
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
        strokeOpacity="0.4"
        strokeWidth="3"
        strokeDasharray="6 16"
        strokeLinecap="round"
        transform="rotate(-90 60 60)"
      />
      <g className="fast-head" style={{ transform: `rotate(${turn * 360}deg)` }}>
        <g className="marker-drift">
          <path d="M74 10.5 88 18 74 25.5z" fill="currentColor" />
          <circle cx="60" cy="18" r="9" fill="var(--color-ink)" />
          <circle cx="60" cy="18" r="4.2" fill={head} />
        </g>
      </g>
      {percent !== undefined ? (
        <text x="60" y="66" textAnchor="middle" fill="currentColor" fontSize="22" fontWeight="650">
          {percent}%
        </text>
      ) : null}
    </svg>
  );
}
