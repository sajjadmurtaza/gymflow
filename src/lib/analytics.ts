export const ANALYTICS_KEY = "gymflow-analytics";
export const ANALYTICS_LIMIT = 200;

export type AnalyticsEvent =
  | { name: "page_view"; path: string }
  | { name: "workout_started" }
  | { name: "set_completed"; exerciseId: string }
  | { name: "exercise_swapped"; fromId: string; toId: string }
  | { name: "gym_saved"; count: number };

export type StoredEvent = AnalyticsEvent & { at: string };

type Store = {
  now: () => string;
  read: () => string | null;
  write: (value: string) => void;
  send?: (body: string) => void;
};

export function record(event: AnalyticsEvent, store: Store): StoredEvent {
  const stored: StoredEvent = { ...event, at: store.now() };
  let current: StoredEvent[] = [];
  const raw = store.read();
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as StoredEvent[];
      if (Array.isArray(parsed)) current = parsed;
    } catch {
      current = [];
    }
  }
  store.write(JSON.stringify([...current, stored].slice(-ANALYTICS_LIMIT)));
  store.send?.(JSON.stringify(stored));
  return stored;
}

export function track(event: AnalyticsEvent): StoredEvent | null {
  if (typeof window === "undefined") return null;
  const endpoint = process.env.NEXT_PUBLIC_ANALYTICS_URL;
  return record(event, {
    now: () => new Date().toISOString(),
    read: () => window.localStorage.getItem(ANALYTICS_KEY),
    write: (value) => window.localStorage.setItem(ANALYTICS_KEY, value),
    send: endpoint ? (body) => navigator.sendBeacon(endpoint, body) : undefined,
  });
}
