export function BreathingPhaseView({
  kicker,
  title,
  remaining,
  remainingLabel,
  phaseLabel,
  phaseCountdown,
  color,
  ringProgress,
  scale,
  paused,
  pulsing,
  cue,
  pauseLabel,
  endLabel,
  doneLabel,
  onPause,
  onEnd,
}: {
  kicker: string;
  title: string;
  remaining: string;
  remainingLabel: string;
  phaseLabel: string;
  phaseCountdown: string;
  color: string;
  ringProgress: number;
  scale: number;
  paused: boolean;
  pulsing: boolean;
  cue: string;
  pauseLabel?: string;
  endLabel?: string;
  doneLabel?: string;
  onPause?: () => void;
  onEnd?: () => void;
}) {
  return (
    <main className="px-5 pb-8 pt-12 text-center">
      <p className="text-[13px] font-medium tracking-[0.14em] text-muted">{kicker}</p>
      <h1 className="mt-2 text-[32px] font-semibold">{title}</h1>
      <p className="mt-6 text-[28px] font-semibold tabular-nums">{remaining}</p>
      <p className="text-[13px] text-muted">{remainingLabel}</p>
      <p className="mt-6 text-[13px] font-medium tracking-[0.14em]" style={{ color }}>
        {phaseLabel}
      </p>
      <p className="mt-1 text-[40px] font-semibold tabular-nums">{phaseCountdown}</p>
      <div className="relative mx-auto mt-4 h-52 w-52">
        <svg viewBox="0 0 120 120" className="h-full w-full" aria-hidden="true" style={{ color }}>
          <circle cx="60" cy="60" r="46" fill="none" stroke="currentColor" strokeOpacity="0.2" strokeWidth="8" />
          <circle
            cx="60"
            cy="60"
            r="46"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={`${Math.min(1, Math.max(0, ringProgress)) * 289} 289`}
            transform="rotate(-90 60 60)"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <div
            className={`phase-orb h-24 w-24 rounded-full ${pulsing ? "phase-hold" : ""}`}
            style={{ backgroundColor: color, opacity: paused ? 0.45 : 0.85, transform: pulsing ? undefined : `scale(${scale})` }}
          />
        </div>
      </div>
      <p className="mt-4 text-[15px] text-muted">{cue}</p>
      {onPause && onEnd && pauseLabel && endLabel && (
        <div className="mt-8 grid grid-cols-2 gap-2">
          <button type="button" className="h-14 rounded-[20px] bg-surface text-[17px] font-semibold" onClick={onPause}>
            {pauseLabel}
          </button>
          <button type="button" className="h-14 rounded-[20px] bg-lime text-[17px] font-semibold text-graphite" onClick={onEnd}>
            {endLabel}
          </button>
        </div>
      )}
      {doneLabel && <p className="mt-8 text-[17px] font-semibold">{doneLabel}</p>}
    </main>
  );
}
