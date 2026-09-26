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
          <path d="M32 14h26v12h10v96a16 16 0 0 1-16 16H38a16 16 0 0 1-16-16V26h10V14z" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <g className="water-level" style={{ transform: `translateY(${surface}px)` }}>
          <rect x="-40" y="10" width="180" height="200" fill="#3eb6f5" />
          <path className="water-wave" d="M-40 10c18-10 28-10 46 0s28 10 46 0 28-10 46 0 28 10 46 0v24h-184z" fill="#8fd8ff" />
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
        d="M32 14h26v12h10v96a16 16 0 0 1-16 16H38a16 16 0 0 1-16-16V26h10V14z"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
      />
      <path d="M36 8h18a4 4 0 0 1 4 4v4H32v-4a4 4 0 0 1 4-4z" fill="currentColor" opacity="0.85" />
    </svg>
  );
}
