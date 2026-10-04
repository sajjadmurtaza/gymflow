# Storage

Database name: `GymFlowDB`. Current Dexie schema version: **14**.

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
| 12 | `customExercises` |
| 13 | `azkarCheckins` |
| 14 | `weighIns` (`day`). One body-weight log per calendar day |

Each upgrade declares only the new or changed stores. Dexie keeps the earlier stores. Opening `GymFlowDB` does not reset it. `src/db/migration.test.ts` writes rows at an older version and reads them after the current schema opens.

A database that still has `dailySummaries` rows has those rows copied into `days` when it opens. The copy is one numeric date plus `enabledMask` and `completedMask`. Version 11 adds the `privacy` store beside the existing rows. Turning Privacy Lock on is what encrypts them.

```text
Static app data
├─ exercise catalog (src/data/exercises)
└─ food catalog (src/data/foods)

Temporary UI state
└─ food plate being built (React memory)

Persistent user data
└─ GymFlowDB / Dexie / IndexedDB, schema version 13
```

## What is saved

Companion progress is stored as one small record per local calendar date.

`days` is that record. The key is a number such as `20260927`. `enabledMask` and `completedMask` are the seven modules (water, move, mind, meals, sleep, fast, azkar).

GymFlow does not store separate weekly, monthly, yearly, or all-time report records.

Those views are calculated from the relevant daily records when Progress is opened. Percentages and graph points are part of that calculation.

Workout history remains detailed because sets, reps, load, and exercise progression are needed for training history. A finished workout is one `workoutSessions` row: exercise ids, sets, weight, and reps. `activeWorkout` holds the single open session (`id` `current`). Names, photos, and instructions stay in the exercise catalog.

```text
Food catalog
→ bundled static reference data

Current plate being assembled
→ temporary UI state

Calories already eaten / meal check-in
→ user data in GymFlowDB
```

Water stays in `waterEntries` so one addition can be removed. Fasting stays in `fastingSessions` with start and end timestamps. Meals, sleep, movement, and breathing stay in their own stores because those screens edit them. Optional eaten calories sit on the meal check-in.

`personalRecords` is on the schema. Nothing writes it. Progress bests are calculated from finished workouts.

Profile, gym, program, and settings are one record each (`local-user`, `main-gym`, `active-program`, `local`).

Companion modules default to on. Turning one off hides it from today and leaves earlier day rows as they were. My Routine stores each task once. A day can include at most five.

## Privacy Lock

Privacy Lock is implemented. It is optional.

Browser-local storage and persistent storage are not encryption. They describe where the rows live and whether the browser was asked to keep them. Privacy Lock is the extra step that encrypts those rows.

When the lock is on, each user row keeps its index fields (such as `day` or `id`) and stores the rest in an AES-GCM payload. The passphrase derives the key. The key stays in memory. The database stores the salt, the key-derivation parameters, a verifier ciphertext, the IV, and the payload. Reports read the required rows and decrypt them in memory. The catalogs in `src/data` stay ordinary files.

GymFlow cannot recover a forgotten passphrase. Erase deletes the database, including the lock metadata. With the lock off, user rows remain plain records in `GymFlowDB`.

## What is not stored

These values are calculated from their authoritative source:

- week, month, year, and all-time percentages
- graph points
- timer ticks
- animation state
- derived personal records
- temporary food-guide plates
- duplicated exercise names, images, and instructions

Timed screens store a target timestamp. The painted countdown comes from `useWallClock`.

## After a finished workout

`saveCompleted` calls `anchorSavedWork`, which reads `navigator.storage.estimate()` and asks `navigator.storage.persist()`. The request runs only after a finished workout.

GymFlow asks the browser for persistent storage after you have completed a workout. Browser support and approval vary. Clearing this site's data still removes the local copy, and GymFlow currently has no cloud backup or export/import recovery.

That request is not a backup, and it is not Privacy Lock.

## Reset

`resetApplication()` deletes this database and opens it again. That is the typed erase in Settings. It also clears the in-memory privacy key. There is no JSON export or import.

## Adding a version

Add `this.version(n).stores(...)` with only the new or changed stores. Keep the previous version declarations. Extend `src/db/migration.test.ts` so a database written at the previous version still opens.
