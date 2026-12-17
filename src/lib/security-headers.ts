export const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  {
    key: "Link",
    value:
      '</llms.txt>; rel="describedby"; type="text/markdown", </sitemap.xml>; rel="index"; type="application/xml", </humans.txt>; rel="author"',
  },
] as const;

/** Nonce policy for HTML documents. Error responses pass a null nonce and allow no scripts. */
export function contentSecurityPolicy(nonce: string | null, dev = false): string {
  const script = nonce
    ? `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ""}`
    : "script-src 'none'";
  const style = nonce ? `style-src 'self' 'nonce-${nonce}'` : "style-src 'self'";
  const rules = [
    "default-src 'self'",
    script,
    style,
    "img-src 'self' blob: data:",
    "font-src 'self'",
    "connect-src 'self'",
    "worker-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ];
  if (!dev) rules.push("upgrade-insecure-requests");
  return rules.join("; ");
}
