export type StorageReport = {
  usageBytes: number | null;
  quotaBytes: number | null;
};

export type BrowserStorage = {
  estimate?: () => Promise<{ usage?: number; quota?: number }>;
  persisted?: () => Promise<boolean>;
  persist?: () => Promise<boolean>;
};

/** Reads origin usage. Missing or broken estimates stay empty so a save can still finish. */
export async function measureStorage(storage: BrowserStorage | undefined): Promise<StorageReport> {
  if (!storage?.estimate) return { usageBytes: null, quotaBytes: null };
  try {
    const estimate = await storage.estimate();
    return {
      usageBytes: typeof estimate.usage === "number" ? estimate.usage : null,
      quotaBytes: typeof estimate.quota === "number" ? estimate.quota : null,
    };
  } catch {
    return { usageBytes: null, quotaBytes: null };
  }
}

/** Asks the browser to keep this site after a finished workout. Already-kept storage is left alone. */
export async function keepFinishedWork(storage: BrowserStorage | undefined): Promise<boolean> {
  if (!storage?.persist || !storage.persisted) return false;
  try {
    if (await storage.persisted()) return true;
    return await storage.persist();
  } catch {
    return false;
  }
}

export function browserStorage(): BrowserStorage | undefined {
  if (typeof navigator === "undefined" || navigator.storage == null) return undefined;
  return navigator.storage;
}

export async function anchorSavedWork(storage: BrowserStorage | undefined = browserStorage()): Promise<StorageReport> {
  const report = await measureStorage(storage);
  await keepFinishedWork(storage);
  return report;
}
