import Dexie, {
  type DBCore,
  type DBCoreCursor,
  type DBCoreMutateRequest,
  type DBCoreTable,
  type DBCoreTableSchema,
} from "dexie";

const VERIFIER = "gymflow-privacy-lock";
export const PRIVACY_ITERATIONS = 600_000;

type VaultBox = { version: 1; iv: Uint8Array; payload: Uint8Array };
type Plain = Record<string, unknown>;

let sessionKey: CryptoKey | null = null;

export function privacyKey(): CryptoKey | null {
  return sessionKey;
}

export function setPrivacyKey(key: CryptoKey | null): void {
  sessionKey = key;
}

export async function derivePrivacyKey(passphrase: string, salt: Uint8Array, iterations: number): Promise<CryptoKey> {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(passphrase), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: bytesView(salt), iterations, hash: "SHA-256" },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

export async function encryptPrivacy(key: CryptoKey, text: string): Promise<{ iv: Uint8Array; payload: Uint8Array }> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const payload = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(text)));
  return { iv, payload };
}

export async function decryptPrivacy(key: CryptoKey, iv: Uint8Array, payload: Uint8Array): Promise<string> {
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytesView(iv) }, key, bytesView(payload));
  return new TextDecoder().decode(plain);
}

export function installVault(database: Dexie): void {
  database.use({
    stack: "dbcore",
    name: "privacy-vault",
    create(downlevel: DBCore) {
      return {
        ...downlevel,
        table(name: string) {
          const table = downlevel.table(name);
          if (name === "privacy") return table;
          const paths = keyPaths(table.schema);
          return {
            ...table,
            mutate: (req: DBCoreMutateRequest) => sealMutate(table, req, paths),
            get: (req) => table.get(req).then((row) => openVault(row)),
            getMany: (req) => table.getMany(req).then((rows) => Promise.all(rows.map((row) => openVault(row)))),
            query: (req) =>
              table.query(req).then(async (response) => ({
                result: await Promise.all(response.result.map((item) => openVault(item))),
              })),
            openCursor: (req) => decryptedCursor(table, req, paths[0]),
          };
        },
      };
    },
  });
}

async function sealMutate(table: DBCoreTable, req: DBCoreMutateRequest, paths: string[]) {
  if (!sessionKey || req.type === "delete" || req.type === "deleteRange") return table.mutate(req);
  const open = req.values.some((value) => !isSealed(value));
  const values = open
    ? await Dexie.waitFor(Promise.all(req.values.map((value) => (isSealed(value) ? value : sealValue(value as Plain, paths)))))
    : req.values;
  return table.mutate({ ...req, values });
}

async function sealValue(value: Plain, paths: string[]): Promise<unknown> {
  const key = sessionKey!;
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const payload = new Uint8Array(
    await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(encodeRecord(value))),
  );
  const shell: Plain = { vault: { version: 1, iv, payload } };
  for (const path of paths) {
    if (path in value) shell[path] = value[path];
  }
  return shell;
}

async function openVault(value: unknown): Promise<unknown> {
  if (!isSealed(value)) return value;
  if (!sessionKey) throw new Error("GymFlow privacy lock is locked");
  const text = await decryptPrivacy(sessionKey, value.vault.iv, value.vault.payload);
  return decodeRecord(text);
}

async function decryptedCursor(table: DBCoreTable, req: Parameters<DBCoreTable["openCursor"]>[0], primary: string | undefined): Promise<DBCoreCursor | null> {
  const response = await table.query({
    trans: req.trans,
    values: req.values !== false,
    query: req.query,
    direction: req.reverse ? "prev" : "next",
  });
  const rows: unknown[] = [];
  for (const item of response.result) rows.push(await openVault(item));
  if (rows.length === 0) return null;
  return privacyRowCursor(rows, req.trans, primary, req.query.index.extractKey as (value: unknown) => unknown);
}

export function privacyRowCursor(
  rows: unknown[],
  trans: DBCoreCursor["trans"],
  primary: string | undefined,
  extractKey: (value: unknown) => unknown,
): DBCoreCursor {
  let index = -1;
  let stopped = false;
  let callback: (() => void) | null = null;
  let finish: ((value?: unknown) => void) | null = null;
  const keyOf = (row: unknown) => (isPlain(row) ? extractKey(row) : row);
  const step = () => {
    if (stopped) return;
    index += 1;
    if (!callback || index >= rows.length) {
      stopped = true;
      finish?.(undefined);
      return;
    }
    callback();
  };
  const cursor: DBCoreCursor = {
    trans,
    get key() {
      return keyOf(rows[index]);
    },
    get primaryKey() {
      const row = rows[index];
      return isPlain(row) && primary ? row[primary] : keyOf(row);
    },
    get value() {
      return rows[index];
    },
    get done() {
      return stopped;
    },
    continue: () => {
      step();
    },
    continuePrimaryKey: () => {
      step();
    },
    advance: (count: number) => {
      index += Math.max(0, count - 1);
      step();
    },
    start: (onNext: () => void) =>
      new Promise((resolve) => {
        callback = onNext;
        finish = resolve;
        step();
      }),
    stop: (value?: unknown) => {
      stopped = true;
      finish?.(value);
    },
    fail: (error: Error) => {
      stopped = true;
      finish?.(Promise.reject(error));
    },
    next: () => Promise.resolve(cursor),
  };
  return cursor;
}

function isSealed(value: unknown): value is Plain & { vault: VaultBox } {
  if (!isPlain(value)) return false;
  const vault = value.vault;
  if (!isPlain(vault) || vault.version !== 1) return false;
  return bytes(vault.iv) !== null && bytes(vault.payload) !== null;
}

function isPlain(value: unknown): value is Plain {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function keyPaths(schema: DBCoreTableSchema): string[] {
  const found: string[] = [];
  const add = (keyPath: string | string[] | null) => {
    if (typeof keyPath === "string") found.push(keyPath);
  };
  add(schema.primaryKey.keyPath);
  for (const index of schema.indexes) add(index.keyPath);
  return [...new Set(found)];
}

function bytesView(value: Uint8Array): Uint8Array<ArrayBuffer> {
  const copy = new Uint8Array(value.byteLength);
  copy.set(value);
  return copy;
}

function bytes(value: unknown): Uint8Array | null {
  return value instanceof Uint8Array ? value : null;
}

function encodeRecord(value: Plain): string {
  return JSON.stringify(prepare(value));
}

function prepare(value: unknown): unknown {
  if (value instanceof Date) return { __t: "date", v: value.toISOString() };
  if (Array.isArray(value)) return value.map((item) => prepare(item));
  if (isPlain(value)) {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, prepare(item)]));
  }
  return value;
}

function decodeRecord(text: string): unknown {
  return JSON.parse(text, (_key, item: unknown) => {
    if (isPlain(item) && item.__t === "date" && typeof item.v === "string") return new Date(item.v);
    return item;
  });
}

export const privacyVerifier = VERIFIER;
