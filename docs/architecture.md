# Architecture

GymFlow keeps one path for user data.

```text
React UI
   ↓
Services / domain
   ↓
Dexie
   ↓
IndexedDB
```

Screens call services such as `addWater`, `beginMind`, and `saveSleepCheckin`. Those services are the only modules that write tables during normal use. React state is the current screen. It is not a second database.

Static catalogs (exercises, equipment, copy) are imported. They are not user records.

Timed features share `src/services/phases.ts` and `src/services/timing.ts`. A phase or a rest countdown is computed from timestamps and a `now` argument. A `setInterval` only asks React to repaint.

There is no backend, account, or cloud sync. `localStorage` is not the application store.

The folder layout is the current Next.js app tree (`src/app`, `src/services`, `src/engines`, `src/components`, `src/db`). A feature stays in its service and route. A broader `src/features` split is not in the repository.
