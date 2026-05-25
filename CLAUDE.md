# GymTracker — Project Context for Claude Code

## What We're Building
A personal-use mobile gym tracker app for iOS and Android. The app lets the user create
workout routines, assign exercises to specific days, and log sets (weight + reps) per
exercise over time. An AI coach (powered by Gemini API, with Groq as fallback) uses the
user's profile and workout history to generate routines, suggest changes, and give
progress feedback.

This is a single-user personal app — no accounts, no cloud sync, no multi-user features.

---

## Tech Stack
- **Framework**: React Native with Expo (managed workflow)
- **Language**: TypeScript (strict mode)
- **Local Storage**: Expo SQLite (all app data)
- **Navigation**: Expo Router (file-based routing)
- **State Management**: Zustand
- **Icons**: @expo/vector-icons (Ionicons)
- **Date handling**: date-fns (store ISO strings in DB, use date-fns for all manipulation)
- **AI — Primary**: Google Gemini API (Gemini 2.5 Flash, free tier via Google AI Studio)
- **AI — Fallback**: Groq API (Llama 3.3 70B, free tier)

---

## Project Structure
```
app/
  (tabs)/
    index.tsx            # Home / today's workout
    routines.tsx         # Browse & manage routines
    history.tsx          # Workout history & progress
    coach.tsx            # AI coach chat interface
    settings.tsx         # Settings + profile entry
  routine/
    [id].tsx             # Routine detail & edit
  workout/
    [id].tsx             # Active workout session (log sets)

components/
  ExerciseCard.tsx
  SetRow.tsx
  WorkoutSummary.tsx
  CoachMessage.tsx
  ProfileForm.tsx

db/
  schema.ts              # SQLite table definitions + migrations
  routines.ts            # DB queries — routines & days
  exercises.ts           # DB queries — exercise library
  workoutLogs.ts         # DB queries — sessions & sets
  profile.ts             # DB queries — user profile

services/
  ai/
    index.ts             # Single export: getAIResponse(prompt, context)
    gemini.ts            # Gemini API implementation
    groq.ts              # Groq API implementation
    context.ts           # Builds AI context bundle from DB data
    prompts.ts           # All system prompts and prompt templates

hooks/
  useRoutines.ts
  useWorkoutSession.ts
  useHistory.ts
  useProfile.ts
  useAICoach.ts

store/
  workoutStore.ts        # Zustand — active workout session state
  coachStore.ts          # Zustand — chat history for AI coach

constants/
  exercises.ts           # Built-in exercise library (~100 exercises)
  units.ts               # Unit conversion helpers (kg ↔ lbs)
```

---

## Data Model (SQLite)

### profile
| column | type | notes |
|---|---|---|
| id | INTEGER PK | always 1 (single user) |
| name | TEXT | |
| age | INTEGER | |
| height_cm | REAL | store in cm, display converted |
| weight_kg | REAL | store in kg, display converted |
| goal | TEXT | 'strength' \| 'hypertrophy' \| 'fat_loss' \| 'endurance' \| 'general' |
| experience | TEXT | 'beginner' \| 'intermediate' \| 'advanced' |
| days_per_week | INTEGER | how many days available to train |
| notes | TEXT | any extra context the user wants the AI to know |
| updated_at | TEXT | ISO string |

### routines
| column | type | notes |
|---|---|---|
| id | INTEGER PK | |
| name | TEXT | e.g. "5-Day PPL" |
| description | TEXT | |
| is_active | INTEGER | 0 or 1 — only one active routine at a time |
| created_at | TEXT | ISO string |

### routine_days
| column | type | notes |
|---|---|---|
| id | INTEGER PK | |
| routine_id | INTEGER FK | |
| day_of_week | INTEGER | 0=Mon … 6=Sun |
| label | TEXT | e.g. "Push Day", "Legs" |

### routine_exercises
| column | type | notes |
|---|---|---|
| id | INTEGER PK | |
| routine_day_id | INTEGER FK | |
| exercise_id | INTEGER FK | |
| order_index | INTEGER | for drag-to-reorder |

### routine_sets
One row per individual set. Replaces the old single target_sets/reps/weight columns.
| column | type | notes |
|---|---|---|
| id | INTEGER PK | |
| routine_exercise_id | INTEGER FK | |
| set_number | INTEGER | 1-indexed |
| target_reps | INTEGER | e.g. 15, 12, 10 |
| target_weight_kg | REAL | 0 if bodyweight |

This is the source of truth for what the user *intends* to do.
The user edits these when building or updating a routine.
They do NOT auto-update when a workout is logged — they are stable targets.

### exercises
| column | type | notes |
|---|---|---|
| id | INTEGER PK | |
| name | TEXT | |
| muscle_group | TEXT | primary muscle |
| equipment | TEXT | 'barbell' \| 'dumbbell' \| 'machine' \| 'cable' \| 'bodyweight' \| 'other' |
| is_custom | INTEGER | 0=built-in, 1=user-added |

### workout_sessions
| column | type | notes |
|---|---|---|
| id | INTEGER PK | |
| routine_day_id | INTEGER FK | nullable (can log without a routine) |
| date | TEXT | ISO string |
| notes | TEXT | |
| completed_at | TEXT | ISO string, null if abandoned |

### workout_sets
One row per set actually performed. This is the log — never edited after the fact.
| column | type | notes |
|---|---|---|
| id | INTEGER PK | |
| session_id | INTEGER FK | |
| exercise_id | INTEGER FK | |
| set_number | INTEGER | matches routine_sets.set_number |
| reps | INTEGER | what the user actually did |
| weight_kg | REAL | what the user actually used |
| is_pr | INTEGER | 0 or 1, computed on insert vs all previous workout_sets for this exercise |
| completed_at | TEXT | ISO string |

Key query — "last time" for an exercise on the active workout screen:
SELECT ws.set_number, ws.reps, ws.weight_kg
FROM workout_sets ws
JOIN workout_sessions s ON ws.session_id = s.id
WHERE ws.exercise_id = ? AND s.completed_at IS NOT NULL
ORDER BY s.date DESC, ws.set_number ASC
LIMIT [number of sets in routine]

---

## Core Features

### 1. Today screen (Home tab)
- Shows today's scheduled workout based on the active routine
- "Start Workout" launches the active session screen
- If no routine is set, prompt to create one or ask the AI coach

### 2. Active Workout Session
Each exercise is shown as a clean, read-only card. No accidental inputs.

Card layout (top to bottom):
  - Exercise name + meta (muscle group, equipment, set count)
  - "Last session" section: lists each set with reps & weight from the most recent
    completed session for this exercise. Shows "Not logged yet" if no history exists.
  - Two buttons at the bottom of the card:
      "Edit log" — opens a bottom sheet with input fields (one row per set,
        reps + weight). Pre-filled with last session values if they exist.
        Has a Save button. Closing without saving discards changes.
      "Done" — marks this exercise complete and advances to the next one.

Rules:
  - The card itself is fully read-only. Zero tappable elements except the two buttons.
  - Editing only happens inside the Edit log sheet — never inline on the card.
  - Saving the Edit log sheet writes all sets for this exercise to workout_sets at once.
  - "Done" can be tapped without editing — if the user did exactly what they did last
    time, they just hit Done. The previous session's data is copied as today's log.
  - If no previous log exists and the user hits Done without editing, nothing is saved
    for that exercise (it stays "not logged yet" in future sessions).
  - PR badge appears on the card after saving if any set beat a previous best.
  - Progress indicator in the header shows "X of Y exercises".
  - "Finish Workout" button appears after all exercises are marked done.

### 3. Routines tab
- List of all routines; tap to view/edit
- Create new routine: name it, add days, assign exercises from the library
- Set target sets, rep range, and starting weight per exercise
- Drag-to-reorder exercises within a day
- Mark a routine as active

### 4. Exercise Library
- ~100 built-in exercises with muscle group + equipment tags
- User can add custom exercises
- Search + filter when adding to a routine

### 5. History tab
- Chronological list of completed sessions
- Tap a session to see full set log
- Per-exercise view: weight/reps over time (simple line chart)
- PR history per exercise
- Weekly volume summary by muscle group

### 6. AI Coach tab
- Chat interface — user types a message, agent responds
- Agent has full context: profile, active routine, last 4 weeks of workout logs
- Capabilities:
  - Generate a full routine from scratch based on the profile
  - Suggest edits to the current routine (swap exercises, change volume/intensity)
  - Answer progress questions ("Am I progressing on bench press?")
  - Recommend deload or intensity adjustments based on recent performance
- When agent suggests a routine change, show an "Apply Changes" button that writes to DB
- Routine changes proposed by AI are shown as a diff before applying
- Chat history stored in Zustand (not persisted — resets on app restart)

### 7. Profile & Settings (Settings tab)
- Profile form: name, age, height, weight, goal, experience, days/week, free-text notes
- Units toggle: kg / lbs (display only — all storage in metric)
- Active AI provider selector: Gemini (default) / Groq (fallback)
- API key inputs: one field for Gemini key, one for Groq key (stored in Expo SecureStore)
- Default rest timer duration
- Clear all data (with confirmation dialog)

---

## AI Service Layer

The AI layer is fully abstracted. No screen or hook calls Gemini or Groq directly.

```typescript
// services/ai/index.ts
export async function getAIResponse(
  userMessage: string,
  context: AIContext
): Promise<AIResponse>

// services/ai/context.ts
export async function buildAIContext(): Promise<AIContext>
// Reads from DB: profile, active routine, last 28 days of workout_sets

// services/ai/prompts.ts
export const SYSTEM_PROMPT: string
// Describes the agent's role, what it knows, output format rules

export function buildRoutineChangePrompt(suggestion: string): string
// For structured routine edits — asks model to return JSON diff
```

**Provider switching**: `services/ai/index.ts` reads the active provider from settings,
calls `gemini.ts` or `groq.ts` accordingly. Both implement the same internal interface.
Switching providers = one settings toggle, zero code changes.

**Routine change format**: When the agent proposes routine edits, it returns structured
JSON describing the changes (add/remove/swap exercise, change sets/reps/weight).
The app parses this and renders a human-readable diff before the user confirms.

---

## Code Conventions
- TypeScript strict mode — no `any` types
- Functional components only
- All DB access via functions in `db/` — no inline SQL in components or hooks
- All AI calls via `services/ai/index.ts` — no direct provider calls elsewhere
- All weights stored in kg; convert for display using `constants/units.ts`
- API keys stored in Expo SecureStore — never in AsyncStorage or hardcoded
- Error boundaries around the Coach tab and active workout session
- Every screen has: loading state, empty state, error state

---

## Dev Commands
```bash
npx expo start            # Start dev server
npx expo run:ios          # iOS simulator
npx expo run:android      # Android emulator
npx expo lint             # ESLint
npx tsc --noEmit          # Type check
```

---

## UX Guidelines
- Bottom tab navigation: Today · Routines · History · Coach · Settings
- During active workout: large tap targets, minimal typing, fast interactions
- Swipe-to-delete on list items (routines, exercises)
- Haptic feedback on set completion and PR
- Dark mode support (follows system)
- Coach tab: keyboard-aware scroll, input pinned to bottom

---

## Build Order
1. ✅ DB schema + seed exercise library
2. ✅ Profile screen (needed by AI context)
3. Routines screen (create/edit routines and days)
4. Exercise library + search
5. Today screen (show scheduled workout)
6. Active workout session (log sets, rest timer, PR detection)
7. History screen (session list + per-exercise charts)
8. AI service layer (context builder + Gemini + Groq)
9. Coach tab (chat UI wired to AI service)
10. Settings (units, API keys, clear data)

---

## Progress Log

### Session 1 — 2026-05-25

#### Step 1 complete: DB schema + seed ✅
- Expo SDK **54** (managed workflow). Started on SDK 56 but rolled back to 54
  for Expo Go compatibility — latest Play Store Expo Go supports SDK 54.
- Project lives in `GymTracker/` subfolder (parent dir name has a space which
  `create-expo-app` can't use as a project name).
- `expo-router/entry` is the `main` field in `package.json` (file-based routing).
- Old blank-template `index.ts` / `App.tsx` were deleted — they shadowed
  `expo-router/entry` and caused Metro to bundle the wrong entry point.
- `babel-preset-expo` must be installed separately (`npm install babel-preset-expo
  --legacy-peer-deps`) — `npx expo install` doesn't add it automatically.
- All future `npm install` calls need `--legacy-peer-deps` due to a `react-dom`
  peer dep conflict in the expo-router dependency tree.
- `tsconfig.json` uses `paths` without `baseUrl` (TypeScript 5.9 — `baseUrl` is
  deprecated; paths use `./` prefix instead).
- DB migration strategy: `PRAGMA user_version` header (no extra table needed).
  Seed is idempotent (checks `COUNT(*) = 0` before inserting).
- 103 exercises seeded across 11 muscle groups.
- Verified on physical Android device via Expo Go — DB init check screen
  confirmed schema version = 1 and exercises = 103.

#### Step 2 complete: Profile screen ✅
- Profile form lives in the **Settings tab** (`app/(tabs)/settings.tsx`).
- Files created: `db/profile.ts`, `hooks/useProfile.ts`,
  `components/ProfileForm.tsx`.
- `expo-haptics ~15.0.8` installed for save/error feedback.
- Unit display (kg/lbs toggle) is deferred to step 10. Labels are
  hard-coded "Weight (kg)" / "Height (cm)" for now.
- Form fields: name, age, height (cm), weight (kg), goal (5 pills),
  experience (3 pills), days/week (1–7 buttons), notes (multi-line).
- Save flow: validate → haptic → UPDATE profile WHERE id=1 → "Saved ✓"
  for 2 s → idle. Retry uses `key={reloadKey}` remount pattern.
- Today tab still shows the DB init check widget — will be replaced in step 5.

#### Colour tokens (used across all components)
```typescript
const C = {
  bgScreen:    '#121212',
  bgCard:      '#1E1E1E',
  bgInput:     '#1A1A1A',
  border:      '#2A2A2A',
  accent:      '#4FC3F7',
  accentDim:   '#4FC3F726',
  textPrimary: '#FFFFFF',
  textSub:     '#AAAAAA',
  textMuted:   '#666666',
  success:     '#66BB6A',
  error:       '#FF6B6B',
  errorBg:     '#2A1A1A',
};
```

---

## Out of Scope (v1)
- Cloud sync or user accounts
- Social / sharing features
- Video exercise demonstrations
- Apple Health / Google Fit integration
- Push notifications

---

## External AI Export / Import Protocol

The app supports a two-way exchange with any external AI (Claude, ChatGPT, etc.)
via structured `.md` files. This is intentional, deliberate use — not the quick
in-app coach. It is for when the user wants a deeper conversation about their
fitness direction.

---

### Export — "Export to AI" (.md file out)

Triggered from the Coach tab or Settings. Generates a single `.md` file and
offers it as a download/share via the Android share sheet.

The file has two parts:

**Part 1 — Context (human-readable prose + tables)**
Everything the external AI needs to understand the user's current situation:

```
# GymTracker export — [date]

## Profile
- Name, age, height, weight
- Goal: [strength / hypertrophy / fat_loss / endurance / general]
- Experience: [beginner / intermediate / advanced]
- Days available per week: [n]
- Notes: [user's free-text notes]

## Active routine — [routine name]
### [Day label, e.g. Monday — Push Day]
| Exercise | Set | Target reps | Target weight |
|---|---|---|---|
| Bench Press | 1 | 12 | 60 kg |
| Bench Press | 2 | 10 | 65 kg |
...

### [Next day...]
...

## Workout history — last 4 weeks
### [Date] — [Day label]
| Exercise | Set | Reps logged | Weight logged |
|---|---|---|---|
...

## Personal records
| Exercise | Reps | Weight | Date |
|---|---|---|---|
...
```

**Part 2 — Response format instructions (critical)**
A clearly marked section at the end of the export file that instructs the
external AI exactly how to structure its response so the app can parse it:

```
---
## Instructions for AI response

When you are ready to suggest changes, append your response in the following
format AFTER your conversational reply. Do not modify the structure of the
JSON blocks — the app parses these exactly.

If you want to change the routine, include a ```json plan_changes block.
If you have no routine changes (advice only), omit the block entirely.

```json plan_changes
{
  "summary": "Plain English summary of what is changing and why.",
  "routine_name": "New or existing routine name",
  "days": [
    {
      "day_of_week": 0,
      "label": "Push Day",
      "exercises": [
        {
          "exercise_name": "Bench Press",
          "order": 1,
          "sets": [
            { "set_number": 1, "target_reps": 12, "target_weight_kg": 60 },
            { "set_number": 2, "target_reps": 10, "target_weight_kg": 65 },
            { "set_number": 3, "target_reps": 8,  "target_weight_kg": 70 }
          ]
        }
      ]
    }
  ]
}
```

The plan_changes block always describes the FULL new routine, not just the
differences. The app will compute the diff itself.
```

---

### Import — dedicated "Import plan" screen

A standalone screen (accessible from Coach tab or Settings).

Flow:
1. User taps "Import AI response"
2. Android file picker opens — user selects the `.md` file
3. App parses the file, finds the ```json plan_changes block
4. App computes a human-readable diff against the current active routine:
   - Added exercises (green)
   - Removed exercises (red)
   - Changed sets / reps / weight (amber)
   - Unchanged exercises (gray, collapsed by default)
5. The summary field from the JSON is shown at the top as the AI's explanation
6. "Apply full plan" button writes to the DB:
   - Creates a new routine (or updates existing if name matches)
   - Sets it as active
   - Replaces all routine_days, routine_exercises, routine_sets
7. "Cancel" discards everything — no DB writes

Rules:
- If no ```json plan_changes block is found, show a message:
  "No plan changes found in this file. The AI may have given advice only."
- exercise_name is matched against the exercises table by name (case-insensitive).
  If an exercise name is not found, it is flagged in the diff as "Unknown exercise
  — will be created as custom."
- The import never touches workout_sets or workout history. Only the routine.
- The diff screen must be shown and confirmed — there is no silent auto-apply.

---

### Services

```
services/
  export/
    buildExportFile.ts   # Assembles the .md string from DB data
    shareFile.ts         # Writes to temp file, triggers Android share sheet
  import/
    parseImportFile.ts   # Reads .md, extracts plan_changes JSON block
    diffRoutine.ts       # Computes diff between parsed plan and current routine
    applyPlan.ts         # Writes confirmed plan to DB
```

---

### UI additions

Coach tab or Settings — two new buttons:
  "Export to AI"   — triggers buildExportFile + shareFile
  "Import AI response" — navigates to the Import screen

Import screen (app/import.tsx):
  - File picker
  - Diff view (scrollable, colour-coded)
  - AI summary at top
  - "Apply full plan" + "Cancel" buttons
