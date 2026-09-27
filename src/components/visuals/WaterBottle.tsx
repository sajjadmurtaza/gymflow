"use client";

import { useEffect, useId, useRef, useState } from "react";

export function WaterBottle({
  ratio,
  detailed = false,
  className = "",
}: {
  ratio: number;
  detailed?: boolean;
  className?: string;
}) {
  const clip = useId().replace(/:/g, "");
  const fill = Math.min(1, Math.max(0, ratio));
  const surface = 136 - fill * 108;
  const previous = useRef(fill);
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    const crossed = [0.5, 0.75, 1].some((mark) => previous.current < mark && fill >= mark);
    previous.current = fill;
    if (!crossed) return;
    setPulse(true);
    const id = window.setTimeout(() => setPulse(false), 700);
    return () => window.clearTimeout(id);
  }, [fill]);

  return (
    <svg viewBox="0 0 90 156" className={`${className} ${pulse ? "water-pulse" : ""}`} aria-hidden="true">
      <defs>
        <clipPath id={clip}>
          <path d="M30 14h30v10h12v96a18 18 0 0 1-18 18H36a18 18 0 0 1-18-18V24h12V14z" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <g className="water-level" style={{ transform: `translateY(${surface}px)` }}>
          <g className="water-sway">
            <rect x="-40" y="18" width="180" height="200" fill="#3eb6f5" />
            <path className="water-wave" d="M-48 16c16-12 30-12 46 0s30 12 46 0 30-12 46 0 30 12 46 0 30-12 46 0v28h-230z" fill="#9adfef" />
            <path className="water-wave water-wave-back" d="M-36 20c20-7 28-7 48 0s28 7 48 0 28-7 48 0 28 7 48 0v22h-240z" fill="#d7f4ff" opacity="0.8" />
          </g>
        </g>
      </g>
      {detailed &&
        [0.25, 0.5, 0.75, 1].map((mark) => (
          <line
            key={mark}
            x1="62"
            x2="70"
            y1={136 - mark * 108}
            y2={136 - mark * 108}
            stroke="currentColor"
            strokeOpacity="0.35"
            strokeWidth="2"
          />
        ))}
      <path
        d="M30 14h30v10h12v96a18 18 0 0 1-18 18H36a18 18 0 0 1-18-18V24h12V14z"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
      />
      <path d="M34 8h22a4 4 0 0 1 4 4v4H30v-4a4 4 0 0 1 4-4z" fill="currentColor" opacity="0.85" />
    </svg>
  );
}
