# Storage

Database name: `GymFlowDB`. Current Dexie schema version: **6**.

| Version | Stores added |
| --- | --- |
| 1 | `userProfiles`, `gymProfiles`, `programs`, `workoutSessions`, `personalRecords` |
| 2 | `activeWorkout` |
| 3 | `waterEntries`, `fastingSessions` |
| 4 | `preferences` |
| 5 | `movementSessions`, `mindfulnessSessions`, `mealCheckins`, `sleepPreferences`, `windDownMarks` |
| 6 | `sleepCheckins`, `movePreferences` |

Each upgrade declares only the new stores. Dexie keeps the earlier stores. The upgrade test seeds version 5 and opens version 6, then checks that water, workouts, and fasting rows are still there.

Derived views are not stored as their own facts. Examples: the 7+ hour sleep mark is `durationMinutes >= 420`, and a bottle fill is consumed millilitres divided by the goal.

`resetApplication()` deletes this database and opens it again. That is the typed erase in Settings. There is no JSON export or import yet. A failed future import must not replace data that is already valid; that path is not built.

The browser can still clear site data. That is outside the app.
