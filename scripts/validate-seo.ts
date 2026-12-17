/**
 * Multilingual SEO smoke for GymFlow — every locale must appear in sitemap alternates,
 * plus 100% keyword × language coverage.
 * Run: npx tsx scripts/validate-seo.ts
 */
import { htmlLang, locales } from "../src/i18n/locales";
import { alternatesFor, PUBLIC_PATHS, sitemapEntries } from "../src/lib/seo";
import {
  KEYWORD_LANGS,
  KEYWORD_PAIRS,
  keywordFor,
  keywordsFor,
} from "../src/lib/seo-keywords";
import { existsSync, readFileSync } from "fs";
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

const securityHeaders = readFileSync(
  join(process.cwd(), "src/lib/security-headers.ts"),
  "utf8",
);
if (!securityHeaders.includes('rel="describedby"') || !securityHeaders.includes("/llms.txt")) {
  fail("security-headers missing AEO Link for llms.txt");
} else ok("AEO Link header configured");

const robotsSrc = readFileSync(join(process.cwd(), "src/app/robots.ts"), "utf8");
if (!robotsSrc.includes("/settings") || !robotsSrc.includes("/onboarding")) {
  fail("robots.ts should disallow private /settings and /onboarding");
} else ok("robots disallow private shells");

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

/* --- Keyword packs: pair × locale coverage --- */
if (KEYWORD_LANGS.length !== locales.length) {
  fail(`keyword langs ${KEYWORD_LANGS.length} !== locales ${locales.length}`);
}
for (const code of KEYWORD_LANGS) {
  if (!locales.includes(code)) fail(`keyword lang not in locales: ${code}`);
}
if (KEYWORD_PAIRS.length < 8) fail(`too few keyword pairs: ${KEYWORD_PAIRS.length}`);
else ok(`keyword pairs ${KEYWORD_PAIRS.length}`);

const brandIds = new Set(["brand"]);
const nativeScriptLocales = ["ar", "hi", "ur", "ja", "ko", "zh"] as const;

for (const pair of KEYWORD_PAIRS) {
  for (const locale of locales) {
    const kw = keywordFor(locale, pair).trim();
    if (!kw) fail(`empty keyword ${pair.id}/${locale}`);
    if (!keywordsFor(locale).includes(kw)) {
      fail(`keywordsFor(${locale}) missing ${pair.id}`);
    }
  }
  if (brandIds.has(pair.id)) continue;
  for (const locale of locales) {
    if (locale === "en") continue;
    if (keywordFor(locale, pair) === pair.en) {
      fail(`keyword equals English ${pair.id}/${locale}`);
    }
  }
  for (const locale of nativeScriptLocales) {
    if (!/[^\u0000-\u007f]/.test(keywordFor(locale, pair))) {
      fail(`keyword missing native script ${pair.id}/${locale}`);
    }
  }
}
ok(
  `100% keyword coverage (${KEYWORD_PAIRS.length} pairs × ${locales.length} langs)`,
);

if (failed) {
  console.error(`\nSEO validation failed: ${failed}`);
  process.exit(1);
}
console.log(
  `\nSEO validation passed — ${locales.length} languages × ${PUBLIC_PATHS.length} paths, ${KEYWORD_PAIRS.length} keyword pairs`,
);
