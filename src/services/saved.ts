const SAVED = "gymflow-saved";

let queued = false;

/** Tells open screens that a record was saved, so they can reread it. */
export function notifySaved(): void {
  if (typeof window === "undefined" || queued) return;
  queued = true;
  queueMicrotask(() => {
    queued = false;
    window.dispatchEvent(new Event(SAVED));
  });
}

export function onSaved(listener: () => void): () => void {
  if (typeof window === "undefined") return () => undefined;
  window.addEventListener(SAVED, listener);
  return () => window.removeEventListener(SAVED, listener);
}

/** Runs after the write commits, so a reader sees the saved record. */
export function savedHook(this: { onsuccess?: (...args: never[]) => void }): void {
  this.onsuccess = () => notifySaved();
}

type SavedTable = {
  hook(eventName: "creating" | "updating" | "deleting", subscriber: typeof savedHook): void;
};

export function watchSavedTables(tables: SavedTable[]): void {
  for (const table of tables) {
    table.hook("creating", savedHook);
    table.hook("updating", savedHook);
    table.hook("deleting", savedHook);
  }
}
