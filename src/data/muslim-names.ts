import { MUSLIM_GIVEN_NAMES } from "@/data/muslim-given-names";
import { OTHER_GIVEN_NAMES } from "@/data/other-given-names";

export { MUSLIM_GIVEN_NAMES, OTHER_GIVEN_NAMES };

const MUSLIM_SET = new Set(MUSLIM_GIVEN_NAMES.map((name) => name.toLowerCase()));
const OTHER_SET = new Set(OTHER_GIVEN_NAMES.map((name) => name.toLowerCase()));
const MUSLIM_LOWER = [...MUSLIM_SET];
const OTHER_LOWER = [...OTHER_SET];

const SKIP_TOKENS = new Set(["bin", "bint", "binti", "ibn", "al", "el", "van", "de", "da", "das", "la", "le", "the", "mr", "mrs", "ms", "dr", "and"]);

export function normalizePersonName(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z\s'-]+/g, " ")
    .trim();
}

/** Each word in a typed name, skipping particles. "Sajjad Murtaza" → sajjad, murtaza. */
export function givenNameTokens(value: string | null | undefined): string[] {
  const norm = normalizePersonName(value ?? "");
  if (!norm) return [];
  return norm.split(/[\s'-]+/).filter((token) => token.length > 1 && !SKIP_TOKENS.has(token));
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const row = Array.from({ length: n + 1 }, (_, index) => index);
  for (let i = 1; i <= m; i += 1) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= n; j += 1) {
      const cur = row[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + cost);
      prev = cur;
    }
  }
  return row[n];
}

function closeEnough(token: string, candidate: string): { ok: boolean; dist: number; sim: number } {
  const dist = levenshtein(token, candidate);
  const maxLen = Math.max(token.length, candidate.length);
  const sim = maxLen === 0 ? 1 : 1 - dist / maxLen;
  if (dist === 0) return { ok: true, dist, sim: 1 };
  if (maxLen < 5) return { ok: false, dist, sim };
  return { ok: sim >= 0.9, dist, sim };
}

function bestClose(token: string, names: string[]): { dist: number; sim: number } | null {
  let best: { dist: number; sim: number } | null = null;
  for (const name of names) {
    if (Math.abs(name.length - token.length) > 2) continue;
    const hit = closeEnough(token, name);
    if (!hit.ok) continue;
    if (!best || hit.dist < best.dist || (hit.dist === best.dist && hit.sim > best.sim)) {
      best = { dist: hit.dist, sim: hit.sim };
    }
  }
  return best;
}

type TokenHit = "muslim" | "other" | "unknown";

function classifyToken(token: string): TokenHit {
  if (MUSLIM_SET.has(token)) return "muslim";
  if (OTHER_SET.has(token)) return "other";
  const muslim = bestClose(token, MUSLIM_LOWER);
  const other = bestClose(token, OTHER_LOWER);
  if (muslim && (!other || muslim.dist < other.dist || (muslim.dist === other.dist && muslim.sim >= other.sim))) {
    return "muslim";
  }
  if (other) return "other";
  return "unknown";
}

/**
 * True when any word looks like a Muslim given name.
 * Exact Muslim wins; known Christian/Hindu/other given names are excluded;
 * a near spelling (about 90%, or one letter off on longer names) still counts.
 */
export function isMuslimGivenName(value: string | null | undefined): boolean {
  const tokens = givenNameTokens(value);
  if (tokens.length === 0) return false;
  if (MUSLIM_SET.has(tokens.join(""))) return true;
  return tokens.some((token) => classifyToken(token) === "muslim");
}

type FaithProfile = { name?: string | null; muslim?: boolean } | null | undefined;

export function azkarUnlockedFor(profile: FaithProfile): boolean {
  return isMuslimGivenName(profile?.name) && profile?.muslim === true;
}

export function azkarPromptDue(profile: FaithProfile): boolean {
  return Boolean(profile) && isMuslimGivenName(profile?.name) && profile?.muslim === undefined;
}
