import { securityHeaders } from "@/lib/security-headers";

export const REQUEST_LIMIT = 90;
export const WINDOW_MS = 60_000;

const PROBE_PREFIXES = ["/.env", "/.git", "/.aws", "/wp-admin", "/wp-login.php", "/xmlrpc.php", "/phpmyadmin", "/cgi-bin"];

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

export type GuardDecision = { allowed: true } | { allowed: false; retryAfterSeconds: number };

export function resetRequestGuard(): void {
  buckets.clear();
}

export function clientKey(headers: Headers): string {
  return firstAddress(headers.get("x-forwarded-for")) ?? firstAddress(headers.get("x-real-ip")) ?? "local";
}

export function isProbePath(pathname: string): boolean {
  const path = pathname.toLowerCase();
  if (path.includes("..") || path.includes("%2e") || path.includes("\0")) return true;
  if (path.endsWith(".php") || path.endsWith(".asp") || path.endsWith(".aspx")) return true;
  return PROBE_PREFIXES.some((prefix) => path === prefix || path.startsWith(`${prefix}/`));
}

export function allowRequest(key: string, now = Date.now()): GuardDecision {
  const current = buckets.get(key);
  if (!current || now >= current.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return { allowed: true };
  }
  if (current.count >= REQUEST_LIMIT) {
    return { allowed: false, retryAfterSeconds: Math.ceil((current.resetAt - now) / 1000) };
  }
  current.count += 1;
  return { allowed: true };
}

export function guardHeaders(extra: Record<string, string> = {}): Headers {
  const headers = new Headers(extra);
  for (const header of securityHeaders) headers.set(header.key, header.value);
  headers.set("cache-control", "no-store");
  return headers;
}

function firstAddress(value: string | null): string | null {
  const address = value?.split(",")[0]?.trim();
  return address ? address : null;
}
