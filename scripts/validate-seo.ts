/**
 * Multilingual SEO smoke for GymFlow — every locale must appear in sitemap alternates.
 * Run: npx tsx scripts/validate-seo.ts
 */
import { htmlLang, locales } from "../src/i18n/locales";
import { alternatesFor, PUBLIC_PATHS, sitemapEntries } from "../src/lib/seo";
import { existsSync } from "fs";
import { join } from "path";

let failed = 0;
function fail(msg: string) {
  failed += 1;
  console.error(`FAIL: ${msg}`);
}
function ok(msg: string) {
  console.log(`OK: ${msg}`);
}

if (!existsSync(join(process.cwd(), "public/llms.txt"))) {
  fail("missing public/llms.txt");
} else {
  ok("llms.txt present");
}

if (locales.length < 8) fail(`too few locales: ${locales.length}`);
else ok(`locales ${locales.length}`);

const homeAlts = alternatesFor("");
if (!homeAlts["x-default"]) fail("missing x-default");
for (const locale of locales) {
  const key = htmlLang(locale);
  if (!homeAlts[key]) fail(`missing alternate ${key}`);
}
if (homeAlts.zh) fail("bare zh hreflang key; prefer zh-Hans");
if (!homeAlts["zh-Hans"]?.endsWith("/zh")) fail("zh-Hans must point at /zh URL");
else ok("zh-Hans hreflang → /zh");
ok("home hreflang complete");

const entries = sitemapEntries();
const expected = PUBLIC_PATHS.length * locales.length;
if (entries.length !== expected) {
  fail(`sitemap entries ${entries.length} !== ${expected}`);
} else {
  ok(`sitemap entries ${entries.length}`);
}

if (failed) {
  console.error(`\nSEO validation failed: ${failed}`);
  process.exit(1);
}
console.log(`\nSEO validation passed — ${locales.length} languages × ${PUBLIC_PATHS.length} paths`);
