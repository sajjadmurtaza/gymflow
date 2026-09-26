"use client";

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
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const fast = Math.min(0.95, Math.max(0.05, fastingShare));
  const fastLength = circumference * fast;
  const eatLength = circumference - fastLength;
  const amount = Math.min(1, Math.max(0, progress));
  const activeLength = (phase === "eating" ? eatLength : fastLength) * amount;
  const activeOffset = phase === "eating" ? -fastLength : 0;

  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      <circle cx="60" cy="60" r={radius} fill="none" stroke="currentColor" strokeOpacity="0.18" strokeWidth="10" />
      <circle
        cx="60"
        cy="60"
        r={radius}
        fill="none"
        stroke="#ffb089"
        strokeOpacity="0.45"
        strokeWidth="10"
        strokeDasharray={`${eatLength} ${circumference - eatLength}`}
        strokeDashoffset={-fastLength}
        strokeLinecap="butt"
        transform="rotate(-90 60 60)"
      />
      <circle
        cx="60"
        cy="60"
        r={radius}
        fill="none"
        stroke="var(--color-lime)"
        strokeWidth="10"
        strokeDasharray={`${Math.max(activeLength, 0.01)} ${circumference}`}
        strokeDashoffset={activeOffset}
        strokeLinecap="round"
        transform="rotate(-90 60 60)"
      />
    </svg>
  );
}
