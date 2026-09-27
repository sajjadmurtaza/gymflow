"use client";

export function StepRange({
  label,
  value,
  min,
  max,
  step,
  display,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (value: number) => void;
}) {
  return (
    <div className="mt-4 flex items-center justify-between rounded-[20px] bg-surface px-4 py-3 text-left">
      <div>
        <p className="text-[13px] text-muted">{label}</p>
        <p className="mt-1 text-[22px] font-semibold tabular-nums">{display}</p>
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          aria-label={label}
          disabled={value <= min}
          onClick={() => onChange(Math.max(min, value - step))}
          className="h-12 w-12 rounded-[14px] bg-elevated text-[22px] font-semibold disabled:opacity-40"
        >
          −
        </button>
        <button
          type="button"
          aria-label={label}
          disabled={value >= max}
          onClick={() => onChange(Math.min(max, value + step))}
          className="h-12 w-12 rounded-[14px] bg-elevated text-[22px] font-semibold disabled:opacity-40"
        >
          +
        </button>
      </div>
    </div>
  );
}
