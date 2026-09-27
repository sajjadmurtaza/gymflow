export function PlankFigure({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 120" className={className} aria-hidden="true">
      <ellipse cx="168" cy="78" rx="34" ry="10" fill="currentColor" opacity="0.35" />
      <path d="M46 58 C70 50 120 46 168 54" fill="none" stroke="currentColor" strokeWidth="16" strokeLinecap="round" />
      <path d="M150 58 C168 70 186 82 198 86" fill="none" stroke="currentColor" strokeWidth="12" strokeLinecap="round" />
      <circle cx="36" cy="52" r="12" fill="currentColor" />
      <path d="M78 62 C86 78 92 86 96 96" fill="none" stroke="currentColor" strokeWidth="10" strokeLinecap="round" />
      <ellipse cx="112" cy="62" rx="18" ry="9" className="fill-muscle" />
      <ellipse cx="148" cy="66" rx="10" ry="6" className="fill-muscle" opacity="0.55" />
    </svg>
  );
}
