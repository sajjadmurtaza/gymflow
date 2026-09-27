"use client";

export function FastingKey({ fasting, eating }: { fasting: string; eating: string }) {
  return (
    <p className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted">
      <span className="inline-flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-full bg-lime" />
        {fasting}
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-full bg-window" />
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
  const radius = 44;
  const width = 12;
  const circumference = 2 * Math.PI * radius;
  const fast = Math.min(0.95, Math.max(0.05, fastingShare));
  const amount = Math.min(1, Math.max(0, progress));
  const turn = phase === "eating" ? fast + amount * (1 - fast) : amount * fast;

  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <circle cx="60" cy="60" r={radius} fill="none" stroke="var(--color-line)" strokeWidth={width} />
      <circle
        cx="60"
        cy="60"
        r={radius}
        fill="none"
        stroke="var(--color-window)"
        strokeWidth={width}
        strokeLinecap="round"
        strokeDasharray={`${circumference * (1 - fast) - 8} ${circumference}`}
        strokeDashoffset={-(circumference * fast + 4)}
        transform="rotate(-90 60 60)"
      />
      <circle
        cx="60"
        cy="60"
        r={radius}
        fill="none"
        stroke="var(--color-lime)"
        strokeWidth={width}
        strokeLinecap="round"
        strokeDasharray={`${circumference * fast - 8} ${circumference}`}
        strokeDashoffset={4}
        transform="rotate(-90 60 60)"
      />
      <path d="M48 9.2 68 16 48 22.8Z" fill="#f7f8fa" />
      <g className="fast-head" style={{ transform: `rotate(${turn * 360}deg)` }}>
        <circle cx="60" cy="16" r="11" fill="#f7f8fa" stroke="#09090b" strokeWidth="1.5" />
        <path d="M60 23.2c.9-2.4 3.4-3.8 3.4-6.4 0-2.1-1.6-3.4-2.4-5.8-.8 2.4-2.4 3.7-2.4 5.8 0 2.6 2.5 4 2.4 6.4Z" fill="var(--color-eat)" />
      </g>
      {percent !== undefined ? (
        <text x="60" y="66" textAnchor="middle" fill="currentColor" fontSize="22" fontWeight="650">
          {percent}%
        </text>
      ) : null}
    </svg>
  );
}
