/**
 * db/profile.ts
 *
 * Database query layer for the user profile.
 * All functions accept a SQLiteDatabase argument — they never call getDb()
 * directly so they work equally well with useSQLiteContext() (in components)
 * and with getDb() (in non-React code such as the AI context builder).
 */

import type { SQLiteDatabase } from 'expo-sqlite';

// ─── Types ───────────────────────────────────────────────────────────────────

export type GoalType =
  | 'strength'
  | 'hypertrophy'
  | 'fat_loss'
  | 'endurance'
  | 'general';

export type ExperienceType = 'beginner' | 'intermediate' | 'advanced';

/** Exact shape of the profile row as stored in SQLite. */
export interface ProfileRow {
  id: number;
  name: string;
  age: number | null;
  height_cm: number | null;
  weight_kg: number | null;
  goal: GoalType;
  experience: ExperienceType;
  days_per_week: number | null;
  notes: string;
  updated_at: string;
}

/**
 * Form working state.
 * Numeric fields are strings so TextInput can display partial / empty entry
 * without coercing '' to 0. Conversion to numbers happens at save time only.
 */
export interface ProfileDraft {
  name: string;
  age: string;        // '' means NULL in DB
  height_cm: string;  // '' means NULL in DB
  weight_kg: string;  // '' means NULL in DB
  goal: GoalType;
  experience: ExperienceType;
  days_per_week: number | null;
  notes: string;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Convert a DB row to the draft format used by the form.
 * Numeric nullable fields become empty strings when null.
 */
export function rowToDraft(row: ProfileRow): ProfileDraft {
  return {
    name: row.name,
    age: row.age !== null ? String(row.age) : '',
    height_cm: row.height_cm !== null ? String(row.height_cm) : '',
    weight_kg: row.weight_kg !== null ? String(row.weight_kg) : '',
    goal: row.goal,
    experience: row.experience,
    days_per_week: row.days_per_week,
    notes: row.notes,
  };
}

// ─── Queries ─────────────────────────────────────────────────────────────────

/**
 * Load the single profile row (id = 1).
 * Throws if the row is missing — indicates the DB migration did not run.
 */
export async function getProfile(db: SQLiteDatabase): Promise<ProfileRow> {
  const row = await db.getFirstAsync<ProfileRow>(
    `SELECT id, name, age, height_cm, weight_kg, goal, experience,
            days_per_week, notes, updated_at
     FROM profile
     WHERE id = 1`
  );
  if (!row) {
    throw new Error(
      'Profile row not found. The database migration may not have run correctly.'
    );
  }
  return row;
}

/**
 * Persist a profile draft to the database.
 * Numeric string fields are converted here:
 *   - empty string   → NULL
 *   - non-empty      → parsed float / int
 * updated_at is always set to the current ISO timestamp.
 */
export async function saveProfile(
  db: SQLiteDatabase,
  draft: ProfileDraft
): Promise<void> {
  const age =
    draft.age.trim() === ''
      ? null
      : parseInt(draft.age, 10);

  const height_cm =
    draft.height_cm.trim() === ''
      ? null
      : parseFloat(draft.height_cm);

  const weight_kg =
    draft.weight_kg.trim() === ''
      ? null
      : parseFloat(draft.weight_kg);

  const updated_at = new Date().toISOString();

  await db.runAsync(
    `UPDATE profile
     SET name        = ?,
         age         = ?,
         height_cm   = ?,
         weight_kg   = ?,
         goal        = ?,
         experience  = ?,
         days_per_week = ?,
         notes       = ?,
         updated_at  = ?
     WHERE id = 1`,
    draft.name.trim(),
    age,
    height_cm,
    weight_kg,
    draft.goal,
    draft.experience,
    draft.days_per_week,
    draft.notes,
    updated_at
  );
}
