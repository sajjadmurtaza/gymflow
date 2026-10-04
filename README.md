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
- **Companions.** Water, Move, Mind, Meals, Sleep, Fasting, and Azkar can each be turned off in Settings. A hidden module is not counted as a missed check-in. A fast keeps a start and an end because it can cross midnight. Azkar offers morning and evening remembrances with a daily check-in. My Routine holds up to five personal items due on one day.
- **Settings.** Switch language and feel, choose which companions appear, and erase this browser's GymFlow data by typing the confirmation word.

Locales: English, Spanish, French, German, Portuguese, Japanese, Korean, Chinese, Arabic, Hindi, and Urdu. The address is prefixed (`/en`, `/de`, `/ur`, and the rest). Urdu is chosen in Settings.

Selecting and copying page text is blocked outside text fields. The browser's own menu can still open developer tools.

## How data is stored

Three kinds of data stay separate. Details are in [docs/storage.md](docs/storage.md) and [docs/architecture.md](docs/architecture.md).

```text
Static app data
├─ exercise catalog
└─ food catalog

Temporary UI state
└─ food plate being built

Persistent user data
└─ GymFlowDB / Dexie / IndexedDB, schema version 13
```

Opening an existing `GymFlowDB` keeps its rows. A schema upgrade does not reset the database. Companion days saved before the day-row schema are copied into one `days` record per date. The privacy store is added beside those rows. Earlier workouts, water, and settings remain.

Companion progress is one small record per local calendar date: a number such as `20260927`, plus two integers for which modules were on and which were finished. GymFlow does not store separate weekly, monthly, yearly, or all-time report records. Those views, including percentages and graph points, are calculated from the relevant daily records when Progress is opened.

Workout history remains detailed because sets, reps, load, and exercise progression are needed for training history. Exercise names, photos, and instructions stay in the catalog. The session stores ids.

Water additions stay as individual entries so a glass can be removed. Fasting, meals, sleep, movement, and breathing stay as their own records because those screens edit them.

```text
Food catalog
→ bundled static reference data

Current plate being assembled
→ temporary UI state

Calories already eaten / meal check-in
→ user data in GymFlowDB
```

The plate disappears when you leave the food guide. The optional "calories already eaten" figure is saved with that day's meal check-in and does not, by itself, mark Meals done.

Privacy Lock is implemented. It is optional, and it is separate from browser-local storage. Turning it on derives an AES-GCM key from the passphrase. The key stays in memory. IndexedDB then keeps the record id and date in the clear and stores the health details as ciphertext. GymFlow cannot recover a forgotten passphrase. With the lock off, records sit in this browser's `GymFlowDB` without that extra encryption. Erase deletes the local database, including the lock.

GymFlow asks the browser for persistent storage after you have completed a workout. Browser support and approval vary. Clearing this site's data still removes the local copy, and GymFlow currently has no cloud backup or export/import recovery. A different address starts empty.

There is no third-party analytics script. Local storage is not a legal compliance certificate. A service worker is not registered, so the app is not a fully offline install.

### What is not stored

GymFlow calculates these from their source data instead of saving them:

- week, month, year, and all-time percentages
- graph points
- timer ticks and animation state
- derived personal records
- temporary food-guide plates
- copies of exercise names, images, and instructions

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
- `src/i18n` — all eleven locales
- `docs` — architecture, storage, and the screen images in `docs/visuals`

## Changing the app

New user-facing copy goes in the matching i18n module, in every locale. The i18n test rejects an English sentence copied unchanged into another language.

A new exercise goes in `src/data/exercises/catalog.ts` with a name in every locale. The plan only uses equipment saved on the gym.

A new table is a higher `this.version(n).stores(...)` that names only the new or changed stores. See [docs/storage.md](docs/storage.md).

Timed screens (rest, fasting, movement, plank, breathing) store a target timestamp and paint from `useWallClock`.

## Limits

- There is no cloud sync and no background reminder.
- There is no export or import. Clearing site data removes the only copy.
- A service worker is not registered. The web app manifest is served from `src/app/webmanifest/route.ts`. The manifest alone does not make the app available offline.
- Sleep, meal, and water logs do not change the generated session's weights or exercise list.
- Asking the browser to persist site data is separate from Privacy Lock. One is a storage hint. The other is optional encryption.
