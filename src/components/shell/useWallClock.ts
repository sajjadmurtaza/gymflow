"use client";

import { useEffect, useState } from "react";

/** Repaints from the wall clock. Interval and tab focus do not create the time. */
export function useWallClock(live: boolean, intervalMs = 1000): number {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!live) return;
    const tick = () => setNow(Date.now());
    const id = window.setInterval(tick, intervalMs);
    const onShow = () => {
      if (document.visibilityState === "visible") tick();
    };
    document.addEventListener("visibilitychange", onShow);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onShow);
    };
  }, [live, intervalMs]);

  return now;
}
