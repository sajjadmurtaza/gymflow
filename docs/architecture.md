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

Static catalogs (exercises, equipment, food, copy) are imported. They are not user records. The food plate is React state and is not written. Meal check-ins, including optional eaten calories, are user rows.

Privacy Lock is optional AES-GCM over those user rows. `navigator.storage.persist()` is a separate request, made after a finished workout. The browser can decline it. Neither property is a backup.

A service worker is not registered. Progress percentages and graph points are calculated when the page opens. They are not stored.

Timed features share `src/services/phases.ts` and `src/services/timing.ts`. A phase or a rest countdown is computed from timestamps and a `now` argument. A `setInterval` only asks React to repaint.

There is no backend, account, or cloud sync. `localStorage` is not the application store.

The folder layout is the current Next.js app tree (`src/app`, `src/services`, `src/engines`, `src/components`, `src/db`). A feature stays in its service and route. A broader `src/features` split is not in the repository.
