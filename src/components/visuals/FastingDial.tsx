"use client";

const RADIUS = 44;
const CENTER = 60;

export function dialTurn(progress: number, fastingShare: number, phase: "fasting" | "eating" = "fasting"): number {
  const share = Number.isFinite(fastingShare) ? fastingShare : 0.5;
  const fast = Math.min(0.95, Math.max(0.05, share));
  const raw = Number.isFinite(progress) ? progress : 0;
  const amount = Math.min(1, Math.max(0, raw));
  return phase === "eating" ? fast + amount * (1 - fast) : amount * fast;
}

export function ringPoint(turn: number, radius = RADIUS): { x: number; y: number } {
  const angle = turn * Math.PI * 2;
  return {
    x: Math.round((CENTER + radius * Math.sin(angle)) * 100) / 100,
    y: Math.round((CENTER - radius * Math.cos(angle)) * 100) / 100,
  };
}

export function zoneColor(alongFast: number, fastHours: number): "early" | "mid" | "deep" {
  const hours = Math.max(1, fastHours);
  if (alongFast <= Math.min(1, 4 / hours)) return "early";
  if (alongFast <= Math.min(1, 12 / hours)) return "mid";
  return "deep";
}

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
  const radius = RADIUS;
  const width = 12;
  const circumference = 2 * Math.PI * radius;
  const placed = (value: number) => Math.round(value * 100) / 100;
  const fast = Math.min(0.95, Math.max(0.05, Number.isFinite(fastingShare) ? fastingShare : 0.5));
  const amount = Math.min(1, Math.max(0, Number.isFinite(progress) ? progress : 0));
  const turn = dialTurn(progress, fastingShare, phase);
  const hours = Math.max(1, (Number.isFinite(fastingShare) ? fastingShare : 0.5) * 24);
  const steps = Math.max(10, Math.round(fast * 32));
  const inner = 36;
  const zones = Array.from({ length: steps }, (_, index) => {
    const alongFast = (index + 0.5) / steps;
    const place = alongFast * fast;
    const angle = place * Math.PI * 2;
    const passed = phase === "eating" || alongFast <= amount;
    const stage = zoneColor(alongFast, hours);
    const color = stage === "early" ? "var(--color-ok)" : stage === "mid" ? "var(--color-warn)" : "var(--color-muscle)";
    return {
      x: placed(60 + inner * Math.sin(angle)),
      y: placed(60 - inner * Math.cos(angle)),
      color,
      passed,
    };
  });

  const head = 12;
  const ahead = 24;
  const along = (deg: number) => {
    const a = (deg * Math.PI) / 180;
    return { x: 60 + radius * Math.sin(a), y: 60 - radius * Math.cos(a) };
  };
  const tip = along(ahead);
  const base = along(head);
  const side = (head * Math.PI) / 180;
  const px = -Math.sin(side);
  const py = Math.cos(side);
  const wing = 2.6;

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
        strokeDasharray={`${placed(circumference * (1 - fast))} ${placed(circumference * fast)}`}
        strokeDashoffset={-placed(circumference * fast)}
        transform="rotate(-90 60 60)"
      />
      <circle
        cx="60"
        cy="60"
        r={radius}
        fill="none"
        stroke="var(--color-lime)"
        strokeWidth={width}
        strokeDasharray={`${placed(circumference * fast)} ${placed(circumference * (1 - fast))}`}
        transform="rotate(-90 60 60)"
      />
      {zones.map((dot) => (
        <circle key={`${dot.x}-${dot.y}`} cx={dot.x} cy={dot.y} r={dot.passed ? 1.35 : 1.05} fill={dot.color} opacity={dot.passed ? 1 : 0.38} />
      ))}
      <g className="fast-head" style={{ transform: `rotate(${placed(turn * 360)}deg)` }}>
        <path
          d={`M${placed(base.x + px * wing)} ${placed(base.y + py * wing)} L${placed(tip.x)} ${placed(tip.y)} L${placed(base.x - px * wing)} ${placed(base.y - py * wing)} Z`}
          fill="#f7f8fa"
        />
        <g style={{ transform: `rotate(${placed(-turn * 360)}deg)`, transformOrigin: "60px 16px", transformBox: "view-box" }}>
          <g transform="translate(60 16) scale(0.78) translate(-12 -13.5)">
            <path
              fill="#ff3b1f"
              d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"
            />
            <path fill="#ffb25a" d="M12 10.4c.9 2 2.4 2.7 2.7 4.8.3 1.6-1 3.1-2.7 3.6-1.7-.5-3-2-2.7-3.6.3-2.1 1.8-2.8 2.7-4.8z" />
            <path fill="#3eb0ff" d="M9.5 16c.45 2.5 1.5 4 2.5 4.4 1-.4 2.05-1.9 2.5-4.4-.65 1.35-1.45 2-2.5 2s-1.85-.65-2.5-2z" />
          </g>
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
