# GymFlow

GymFlow is a visual gym coach that runs in the browser. The workout is the product. Between sessions it can show water, a short movement, guided breathing, a meal check-in, a sleep check-in, and an optional fast. Those extras stay on Today. They do not replace the session.

## Product Principles

- Beginner-first: the first path is pick a goal, name the gym, and start the session you already have equipment for.
- Visual guidance: equipment, the water bottle, the fast ring, and the breathing phase are pictures, not only labels.
- Workout-first: the session card stays above the day grid.
- Private browser-local data: records stay in this browser. There is no account.
- Show first, explain second.

## Current Feature Status

**Implemented**

- Onboarding, goal, and a woman / man visual feel
- Gym equipment selection and a generated plan
- Workout logging, rest timing, and progress
- Today recommendations from local data
- Hydration with the filling bottle
- Fasting with the day ring
- Move suggestions that follow the training day, plus an optional daily plank
- Guided breathing (relax, box, belly) with a phase color, label, and countdown
- Meal check-in and a morning sleep check-in
- Wind-down bedtime preference, separate from the sleep log
- Settings: language, feel, companion modules, move preferences, and a typed erase of local data
- My Routine: up to five personal items due on one day, stored only on this phone
- Ten locales

**Not implemented**

- JSON backup export and import
- A verified offline service worker
- Browser end-to-end tests
- Cloud sync, accounts, calorie tracking, or a medical score

Sleep logged under 7 hours does not change weights, rest, or the plan.

## Technology Stack

Next.js (App Router), React, TypeScript, Tailwind CSS, Dexie on IndexedDB, Vitest. Copy lives in `src/i18n`.

## Architecture

```text
React UI
   ↓
Services / domain
   ↓
Dexie
   ↓
IndexedDB
```

Screens do not call Dexie tables directly. See [docs/architecture.md](docs/architecture.md).

## Storage & Privacy

User records are IndexedDB (`GymFlowDB`) in the current browser. There is no backend, no account, and no cloud profile. Clearing site data for this address deletes the gym, workouts, and wellbeing logs. A different address is a different empty database.

## Dexie Schema

Schema version 9. The store list and what each version added are in [docs/storage.md](docs/storage.md).

Water, Move, and Sleep start on. Mind, Meals, and Fasting start off. My Routine starts on and stays empty until you keep a suggestion or add your own. The day count uses only the companion modules that are on, so a hidden module is not an incomplete check-in. Progress shows that week's percentage and an all-time percentage from the same counts. Earlier days keep the modules that were on then. There are no browser reminders.

## Database Migrations

Add a higher `this.version(n).stores(...)` entry that names only the new or changed stores. Do not delete the database to fix a schema. `src/db/migration.test.ts` seeds version 5 and opens the current schema.

## Timer Architecture

Workout rest, fasting, movement, plank, and breathing remaining time are `targetTimestamp - now`. The UI clock (`useWallClock`) only repaints. Pause duration is stored on the session and subtracted the next time the phase is derived.

## Project Structure

- `src/app` — routes
- `src/services` — persistence and pure rules (`phases`, `timing`, `lifestyle`, `storage`, `recommendations`)
- `src/engines` — program generation and progression
- `src/components` — shell and visuals
- `src/data` — exercise catalog
- `src/db` — Dexie schema
- `src/i18n` — locales
- `docs` — architecture and storage notes

## Installation

```bash
npm install
```

## Development

```bash
npm run dev
```

Next.js serves the app on port 3000 unless that port is already in use.

## Type Checking

```bash
npx tsc --noEmit
```

`strict` and `noImplicitAny` are on.

## Linting

```bash
npx eslint . --max-warnings 0
```

## Tests

```bash
npx vitest run --coverage
```

IndexedDB tests use `fake-indexeddb`, which is already a dev dependency.

## Coverage

The enforced gate is 100% statements, branches, functions, and lines for `src/engines`, `src/services`, `src/lib`, `src/db`, `src/middleware.ts`, and the listed `src/i18n` modules. Screens are not in that gate. Domain and storage tests still have to assert outcomes.

## Production Build

```bash
npm run build
```

## Localization

Locales: English, Spanish, French, German, Portuguese, Japanese, Korean, Chinese, Arabic, and Hindi. Routes are prefixed (`/en`, `/de`, …). New user-facing copy goes in the existing i18n modules, in every locale, and the i18n test rejects an English sentence left unchanged in another language. Component files are scanned so English text nodes are not committed inside JSX.

## Themes / Design System

`data-feel="man"` and `data-feel="woman"` switch the shell tokens (background, surface, accent). The woman feel is the same dark shell with a warm gold accent. Breathing phases use `--color-phase-inhale`, `--color-phase-hold`, `--color-phase-exhale`, and `--color-phase-paused`. The woman feel overrides those phase colors. Phase color is never the only signal: the phase name and countdown are always shown.

## Accessibility

New controls use buttons or links, at least a 44px target (`h-14` or `h-12`), and visible text. Breathing and plank timers respect `prefers-reduced-motion` by dropping the expand/contract animation.

## PWA / Offline Status

`src/app/webmanifest/route.ts` serves a web app manifest (standalone display, icons). A service worker is not registered. Offline launch after the browser has dropped the page cache has not been verified. Do not describe GymFlow as a finished offline PWA.

## Backup / Import / Reset Status

Settings can erase the local database after the confirmation word for that locale is typed exactly once. Export and import are not implemented. Do not describe backup as supported.

## Adding a Feature

Keep the workout path working if the feature is off. Put rules in a service function that takes `now` when time matters. Persist through that service, immediately, on the user action. Render through existing locale copy and theme tokens.

## Adding a Dexie Table

Bump the schema version, declare the new store, keep old stores, and add a test that writes the previous version and reads it after open. See [docs/storage.md](docs/storage.md).

## Adding an Exercise

Add the exercise to `src/data/exercises/catalog.ts` and its name in every locale. The catalog test expects every id to have a label.

## Adding Equipment

Follow the existing equipment id in the catalog and gym screen. The plan generator only uses equipment the gym record contains.

## Adding a Translation

Add the locale to `src/i18n/locales.ts` and `next.config.ts`, then fill every copy module. The i18n test fails if a non-English locale still equals the English sentence.

## Testing Strategy

- Domain tests: phase boundaries, hydration, sleep benchmark, recommendations, progression. No React and no Dexie.
- Storage tests: Dexie writes and the version 5 → 6 upgrade, using `fake-indexeddb`.
- Interaction tests: breathing pause/end controls, and logging a sleep range. React Testing Library is already installed.
- Browser end-to-end is not set up. Playwright is not a dependency.

## Known Limitations

- Closing the browser does not wake GymFlow for a 13:00 or bedtime alert.
- Export, import, and a verified offline worker are not shipped.
- Today and the movement screen still contain more layout than the breathing view.
- IndexedDB data does not move with a new deployment hostname.
