# GymFlow SEO

Product-specific application of the commercial SEO playbook (intent → crawlable tech → one H1 per page → trust → re-audit).

## Commercial job

| Layer | Decision |
| --- | --- |
| Buyer | Adults who train at home or a small gym and want a plan that fits their equipment |
| Primary queries | home gym workout plan, equipment-based workout, browser gym coach |
| Action | Open a locale home → set gym / program → run a session |
| Trust | No account, no server storage for workouts — data stays in the browser |

Do **not** optimize for gym membership sales, personal trainer booking, or app-store installs.

## Supported locales (11)

`en`, `es`, `fr`, `de`, `pt`, `ja`, `ko`, `zh`, `ar`, `hi`, `ur`

Route prefix is always `/{locale}/…`. Chinese path stays `/zh`.

## Public vs private

Indexable (see `PUBLIC_PATHS` in `src/lib/seo.ts`):

- `/{locale}` — home
- `/{locale}/program`
- `/{locale}/exercises`
- `/{locale}/progress`
- `/{locale}/gym`
- `/{locale}/workout` — session UI; currently listed in the sitemap like other public paths (not noindex)

There is no separate private shell with `noindex` today. Do not invent `noindex` on `/workout` unless product policy changes — keep crawl behaviour aligned with `PUBLIC_PATHS`.

## Machine layer

| Asset | Role |
| --- | --- |
| `src/app/robots.ts` → `/robots.txt` | Allow `/`; AI bots allowed on `/llms.txt` + key locales |
| `src/app/sitemap.ts` → `/sitemap.xml` | Every locale × `PUBLIC_PATHS`, with `alternates.languages` |
| Canonical / hreflang | `generateMetadata` in `src/app/layout.tsx` via `alternatesFor` |
| `public/llms.txt` | Short product facts for assistants |
| `npm run test:seo` | Locale + alternate + sitemap smoke |

### Hreflang / `html lang`

- Path prefix for Mandarin: `/zh`
- Hreflang key and `<html lang>`: `zh-Hans` via `htmlLang()` in `src/i18n/locales.ts`
- `x-default` → `/en…`

## Audit commands

```bash
npm run test:seo
npm test -- src/lib/lib.test.ts
```

After deploy: open `/robots.txt`, `/sitemap.xml`, `/en`, `/zh` — confirm title, canonical, `lang="zh-Hans"` on `/zh`, and sitemap xhtml alternates.

## When a custom domain ships

1. Set `NEXT_PUBLIC_SITE_URL` (no trailing slash).
2. Re-check sitemap + canonical + OG hosts.
3. Submit sitemap in Search Console / Bing Webmaster.
