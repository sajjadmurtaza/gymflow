# Storage

Database name: `GymFlowDB`. Current Dexie schema version: **11**.

| Version | Stores added |
| --- | --- |
| 1 | `userProfiles`, `gymProfiles`, `programs`, `workoutSessions`, `personalRecords` |
| 2 | `activeWorkout` |
| 3 | `waterEntries`, `fastingSessions` |
| 4 | `preferences` |
| 5 | `movementSessions`, `mindfulnessSessions`, `mealCheckins`, `sleepPreferences`, `windDownMarks` |
| 6 | `sleepCheckins`, `movePreferences` |
| 7 | `routineTasks`, `routineCompletions`, `routinePreferences` |
| 8 | `companionPreferences`, `dailySummaries`, `companionAggregate`, `routineDays`, `routineAggregate` |
| 9 | No new stores |
| 10 | `days` (`day` primary key). Opening copies each previous `dailySummaries` row into `days` |
| 11 | `privacy` (`id`). Stores the salt, KDF parameters, and a verifier ciphertext. The passphrase and the AES key are not stored |

Each upgrade declares only the new or changed stores. Dexie keeps the earlier stores. `src/db/migration.test.ts` writes rows at an older version and reads them after the current schema opens.

## What is saved

`days` is the companion day. The key is a local calendar number such as `20260927`. `enabledMask` and `completedMask` are the six modules (water, move, mind, meals, sleep, fast). Week, month, year, and all-time views sum the rows in that date range. Those views are not stored.

When Privacy Lock is on, each user row keeps its index fields (such as `day` or `id`) and stores the rest in an AES-GCM payload. Reports read those rows and decrypt them in memory. The catalogs in `src/data` stay ordinary files.

A finished workout is one `workoutSessions` row: exercise ids, sets, weight, and reps. `activeWorkout` holds the single open session (`id` `current`). Exercise names and photos come from `src/data/exercises`. Food names come from `src/data/foods`. The food plate on the calorie guide is React state and is not written.

Water stays in `waterEntries` so one addition can be removed. Fasting stays in `fastingSessions` with start and end timestamps. Meals, sleep, movement, and breathing stay in their own stores because those screens edit them. Optional eaten calories sit on the meal check-in.

`personalRecords` exists on the schema. Progress bests are calculated from finished workouts.

Profile, gym, program, and settings are one record each (`local-user`, `main-gym`, `active-program`, `local`).

Companion modules default to on. Turning one off hides it from today and leaves earlier day rows as they were. My Routine stores each task once. A day can include at most five.

## After a finished workout

`saveCompleted` asks `navigator.storage.persist()` and reads `navigator.storage.estimate()`. The browser decides whether to keep the site. Clearing site data for this address still deletes `GymFlowDB`.

## Reset

`resetApplication()` deletes this database and opens it again. That is the typed erase in Settings. There is no JSON export or import.

## Adding a version

Add `this.version(n).stores(...)` with only the new or changed stores. Keep the previous version declarations. Extend `src/db/migration.test.ts` so a database written at the previous version still opens.
