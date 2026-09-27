# GymFlow design system

The product stays black, graphite, white, and lime. New screens use the shared pieces below instead of inventing a second style.

## Color

Tokens live in `src/app/globals.css` and follow the Woman / Man feel.

| Token | Role |
| --- | --- |
| `graphite` | Page background |
| `surface` | Cards and fields |
| `elevated` | A control sitting on a card |
| `ink` | Primary text |
| `muted` | Metadata |
| `lime` | The one strong action color |
| `line` | Quiet borders and empty marks |
| `muscle` | Muscle highlight and the erase action |

Lime is for the main action, the active tab, completed progress, and a switch that is on. A selected option stays on the dark surface with a lime ring and lime text. It does not turn into a solid lime block.

## Type and space

Page titles are 32px. Card titles sit under that. Body copy is 15–16px. Labels and metadata are 13px. Page gutters are 20px (`px-5`). Cards use a 20px radius. Hero photos use 24px. Controls use 14px. Pills are fully round. Primary actions are 56px tall (`h-14`). Touch targets are at least 44px.

## Chrome

`src/components/ui/chrome.tsx` owns the shared controls.

- `Icon` is the only stroke icon family (1.8px, round caps). Settings is always the gear. Back is always the same arrow. The language label uses the same globe, and the language menu uses the same chevron.
- `PageHeader` is the title block on Plan, Explore, Progress, Gym, and Settings. Today keeps its own greeting because the name, date, and sky are unique there.
- `choiceClass` is the selected-option treatment.
- `Toggle` is the only boolean control. Settings, Meals, and the evening check-ins use it.

The shell bar is the same height on every non-workout screen. The five tabs and Settings show the gear at the trailing edge. Every other screen shows Back at the leading edge. Workout hides both, with the bottom tabs.

On a phone the page stays a 430px column with the tabs along the bottom. From a tablet width the column opens to 760px, so cards and photo rows use the space and the day tiles sit three across instead of stretching one thin card across the row. On a desktop the same tabs move to a side column, the page can open to 1180px, and Today keeps the week and routine beside the session. A phone under 360px wide still stacks the day tiles in one column.

## What stays custom

Water, fasting, and breathing keep their own meters. The eating window uses `eat`. Equipment stays photography. The greeting keeps the name, date, and check-ins on the dark side, in the same type. The other side is one park path photographed at morning, afternoon, evening, or night, so the card shows the time of day. Settings is the same gear, on a round surface, at the trailing edge of every top-level page. Locale flags stay in the language menu because they identify a language, not a feature.

The day pictures are photographs of the situation: a park path for a walk, a busy gym for a plank, a seated person under a cloudy sky for mind, a meal on a kitchen table, and a bed by a window for sleep. They do not get a colored light wash. The day tiles (move, plank, mind, meals, sleep) share one grid. On a phone, an odd count gives the last card the full row, still the same height as the other tiles, with the picture beside the status. An even count keeps every card in two equal columns. From a tablet width the tiles sit three across, and the last card stays the same size as the others. Turning daily movement or the plank off removes that card and the grid refits. Below 360px wide the row becomes one column. Water keeps its add buttons and fasting keeps its ring, each on its own row. The fasting ring uses two colors only: lime is the fast, and the eating color is the eating window. A mark travels clockwise with the time, and the same moving mark is on the move and breathing rings. On a tablet the add buttons sit beside the bottle.

My Routine sits under that grid. It is a personal checklist of at most five items due on one day. Checking an item records that the person marked it done for that date. It does not change the wellbeing count.

Water, Move, and Sleep start on. Mind, Meals, and Fasting start off. Turning one off hides its card and removes it from today's count. Earlier days keep the count they had. Progress shows the week's percentage and the all-time percentage from those counts, not a health score.

Nutrition details uses the same page header, the same 40px metric, the same 22px section title, the same 20px cards, and the same 56px lime action. Density bars fade from lime toward `warn`. That marks more energy in less volume. It does not mark a food as good or bad. Today's check-in total follows the companion modules that are on. Plank stays inside Move: turning Move off hides both the walk and the plank, and turning only the plank off hides that card. Earlier daily counts stay as they were.

## Not in the product

Reminders, units, export, import, and a component catalog are not built. Do not add a second button, card, or icon style for one screen.
