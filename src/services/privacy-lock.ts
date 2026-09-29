import { db } from "@/db";
import {
  PRIVACY_ITERATIONS,
  decryptPrivacy,
  derivePrivacyKey,
  encryptPrivacy,
  privacyKey,
  privacyVerifier,
  setPrivacyKey,
} from "@/services/privacy-crypto";

export type PrivacyMeta = {
  id: "local";
  version: 1;
  kdf: "PBKDF2";
  hash: "SHA-256";
  cipher: "AES-GCM";
  iterations: number;
  salt: Uint8Array;
  iv: Uint8Array;
  /** Confirms the passphrase. The key itself is never stored. */
  checkValue: Uint8Array;
  /** Older locks stored the same bytes under this name. */
  verifier?: Uint8Array;
};

export type LockAttempt = "ok" | "short" | "pin" | "on";

export async function privacyStatus(): Promise<"off" | "locked" | "open"> {
  const meta = await db.privacy.get("local");
  if (!meta) return "off";
  const key = privacyKey();
  if (!key) return "locked";
  try {
    return (await decryptPrivacy(key, meta.iv, meta.checkValue ?? meta.verifier!)) === privacyVerifier ? "open" : "locked";
  } catch {
    return "locked";
  }
}

/** Derives a key from the passphrase and encrypts the current user rows. The key stays in memory. */
export async function enablePrivacyLock(
  passphrase: string,
  persist: (meta: PrivacyMeta) => Promise<void> = persistLock,
): Promise<LockAttempt> {
  if ((await db.privacy.get("local")) !== undefined) return "on";
  if (/^\d+$/.test(passphrase)) return "pin";
  if (passphrase.length < 12) return "short";
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await derivePrivacyKey(passphrase, salt, PRIVACY_ITERATIONS);
  const check = await encryptPrivacy(key, privacyVerifier);
  const meta: PrivacyMeta = {
    id: "local",
    version: 1,
    kdf: "PBKDF2",
    hash: "SHA-256",
    cipher: "AES-GCM",
    iterations: PRIVACY_ITERATIONS,
    salt,
    iv: check.iv,
    checkValue: check.payload,
  };
  setPrivacyKey(key);
  try {
    await persist(meta);
  } catch (error) {
    setPrivacyKey(null);
    throw error;
  }
  return "ok";
}

async function persistLock(meta: PrivacyMeta): Promise<void> {
  await db.transaction("rw", db.tables, async () => {
    for (const table of db.tables) {
      if (table.name === "privacy") continue;
      const rows = await table.toArray();
      if (rows.length > 0) await table.bulkPut(rows);
    }
    await db.privacy.put(meta);
  });
}

export async function unlockPrivacyLock(passphrase: string): Promise<boolean> {
  const meta = await db.privacy.get("local");
  if (!meta) return true;
  const key = await derivePrivacyKey(passphrase, meta.salt, meta.iterations);
  try {
    const text = await decryptPrivacy(key, meta.iv, meta.checkValue ?? meta.verifier!);
    if (text !== privacyVerifier) return false;
  } catch {
    return false;
  }
  setPrivacyKey(key);
  return true;
}

export function clearPrivacyKey(): void {
  setPrivacyKey(null);
}
