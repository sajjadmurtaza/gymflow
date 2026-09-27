export function FlowRing({
  progress,
  color = "currentColor",
  className = "",
}: {
  progress: number;
  color?: string;
  className?: string;
}) {
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  const amount = Math.min(1, Math.max(0, progress));

  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true" style={{ color }}>
      <circle cx="60" cy="60" r={radius} fill="none" stroke="currentColor" strokeOpacity="0.18" strokeWidth="9" />
      <circle
        cx="60"
        cy="60"
        r={radius}
        fill="none"
        stroke="currentColor"
        strokeWidth="9"
        strokeLinecap="round"
        strokeDasharray={`${amount * circumference} ${circumference}`}
        transform="rotate(-90 60 60)"
      />
      <circle
        className="ring-flow"
        cx="60"
        cy="60"
        r={radius}
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.7"
        strokeWidth="2.5"
        strokeDasharray="8 14"
        strokeLinecap="round"
        transform="rotate(-90 60 60)"
      />
      <g transform={`rotate(${amount * 360} 60 60)`}>
        <path d="M68 10.2 76 14l-8 3.8z" fill="var(--color-ink)" />
        <circle cx="60" cy="14" r="7" fill="var(--color-ink)" />
        <circle cx="60" cy="14" r="3.4" fill="currentColor" />
      </g>
    </svg>
  );
}
