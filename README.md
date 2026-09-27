# GymFlow

GymFlow is a gym coach that runs in the browser. You pick a goal, name the equipment you have, and train the session that equipment can support. Between sessions, Today can hold water, a short movement, guided breathing, a meal check-in, sleep, and an optional fast. The session card stays first.

There is no account and no server. Workouts and check-ins stay in this browser.

## Screens

These are one sample phone. The name, gym, and session are local data. The graphite page, lime action, and bottom tabs are the product.

<table>
  <tr>
    <td align="center"><img src="docs/visuals/today.png" width="240" alt="Today: night greeting, Resume, and the next session"><br>Today</td>
    <td align="center"><img src="docs/visuals/session.png" width="240" alt="Next session opened to exercise names and set ranges"><br>Session list</td>
    <td align="center"><img src="docs/visuals/progress.png" width="240" alt="The week, companion and water cards, and training still empty"><br>Progress</td>
  </tr>
  <tr>
    <td align="center"><img src="docs/visuals/plan.png" width="240" alt="Plan built for the saved gym, with the current goal selected"><br>Plan</td>
    <td align="center"><img src="docs/visuals/food.png" width="240" alt="Food calorie guide after choosing the Japanese category"><br>Food calorie guide</td>
    <td align="center"><img src="docs/visuals/privacy.png" width="240" alt="Settings privacy lock, with the warning that the passphrase cannot be recovered"><br>Privacy lock</td>
  </tr>
</table>

## What you can do

- **Start.** Choose a goal, mark the gym's equipment, and open a generated plan. A woman or man feel only changes the shell accent.
- **Today.** The next session shows its name, muscles, and length. Show exercises lists each move with its sets and rep range, then hides the list again. Start opens that same list. If a workout is already open, Resume continues it, including sets already logged.
- **Workout.** Log weight and reps, rest from the saved timestamp, and finish the session. An open workout follows the current plan day, so the exercise count on Today and in the session match.
- **Plan and Explore.** Plan shows the week. Explore lists exercise names from the catalog.
- **Progress.** Week, module bars, water, training, a trend, and all-time are calculated when you open the page. The app does not save a weekly, monthly, or yearly report.
- **Food calorie guide.** Search or pick a category, choose a portion, and see an approximate calorie figure. Prepared dishes show a range. The plate total lives in the page until you leave it. An optional "calories already eaten" figure on the meal card is saved with that day's meal check-in and does not, by itself, mark Meals done.
- **Companions.** Water, Move, Mind, Meals, Sleep, and Fasting can each be turned off in Settings. A hidden module is not counted as a missed check-in. A fast keeps a start and an end because it can cross midnight. My Routine holds up to five personal items due on one day.
- **Settings.** Switch language and feel, choose which companions appear, and erase this browser's GymFlow data by typing the confirmation word.

Locales: English, Spanish, French, German, Portuguese, Japanese, Korean, Chinese, Arabic, and Hindi. The address is prefixed (`/en`, `/de`, and the rest).

Selecting and copying page text is blocked outside text fields. The browser's own menu can still open developer tools.

## How data is stored

Database name: `GymFlowDB` (IndexedDB via Dexie, schema version 11). Screens write through services. Details are in [docs/storage.md](docs/storage.md) and [docs/architecture.md](docs/architecture.md).

- One companion day is one row: a numeric date (`20260927`) plus two integers for which modules were on and which were finished. Percentages, charts, and bests are calculated from those rows and from finished workouts.
- A finished workout is one session: exercise ids, set counts, weight, and reps. Names, photos, and instructions stay in the exercise catalog, not in the session.
- Water additions stay as individual entries so a glass can be removed. Fasting, meals, sleep, movement, and breathing stay as their own records because you can still edit them.
- The exercise catalog, food catalog, and images are app files. The food plate is not written to the database.
- Settings can turn on a privacy lock. The passphrase derives an AES-GCM key that stays in memory. IndexedDB then keeps the record id and date in the clear and stores the health details as ciphertext. GymFlow cannot recover a forgotten passphrase. Erase still deletes the local database.
- After a workout is finished, the app asks the browser to keep site data. The browser can still refuse, and clearing site data for this address deletes the gym, workouts, and check-ins. A different address starts empty.
- Export and import are not built. There is no account and no third-party analytics script. Local storage is not a legal compliance certificate.

## Setup

```bash
npm install
npm run dev
```

Open the URL Next.js prints. A free machine uses [http://localhost:3000](http://localhost:3000). If that port is taken, Next.js prints the next free port.

```bash
npx tsc --noEmit
npx eslint . --max-warnings 0
npm test
npm run build
```

`npm test` runs Vitest with coverage. The gate is 100% statements, branches, functions, and lines for `src/engines`, `src/services`, `src/lib`, `src/db`, `src/middleware.ts`, and the i18n modules listed in `vitest.config.ts`. Screens are outside that gate. IndexedDB tests use `fake-indexeddb`.

Stack: Next.js App Router, React, TypeScript (`strict`), Tailwind CSS, Dexie.

## Project layout

- `src/app` — routes
- `src/services` — persistence and rules
- `src/engines` — program generation and progression
- `src/components` — shell and visuals
- `src/data` — exercise and food catalogs
- `src/db` — Dexie schema
- `src/i18n` — all ten locales
- `docs` — architecture, storage, and the screen images in `docs/visuals`

## Changing the app

New user-facing copy goes in the matching i18n module, in every locale. The i18n test rejects an English sentence copied unchanged into another language.

A new exercise goes in `src/data/exercises/catalog.ts` with a name in every locale. The plan only uses equipment saved on the gym.

A new table is a higher `this.version(n).stores(...)` that names only the new or changed stores. See [docs/storage.md](docs/storage.md).

Timed screens (rest, fasting, movement, plank, breathing) store a target timestamp and paint from `useWallClock`.

## Limits

- There is no cloud sync and no background reminder.
- There is no JSON backup.
- A service worker is not registered. The web app manifest is served from `src/app/webmanifest/route.ts`.
- Sleep, meal, and water logs do not change the generated session's weights or exercise list.
