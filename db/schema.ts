/**
 * db/schema.ts
 *
 * SQLite table definitions, migration runner, and exercise library seed.
 *
 * Migration strategy: schema_version stored in SQLite user_version pragma.
 * Each migration is identified by a version number and runs exactly once.
 * New tables/columns are always added in a new migration — never edit existing ones.
 */

import * as SQLite from 'expo-sqlite';
import { SEED_EXERCISES } from '@/constants/exercises';

// ─── Migration definitions ────────────────────────────────────────────────────

/**
 * Version 1 — initial schema.
 * Creates all tables and seeds the built-in exercise library.
 */
const MIGRATION_V1 = `
  PRAGMA journal_mode = WAL;

  -- ── profile ────────────────────────────────────────────────────────────
  CREATE TABLE IF NOT EXISTS profile (
    id           INTEGER PRIMARY KEY NOT NULL CHECK (id = 1),
    name         TEXT    NOT NULL DEFAULT '',
    age          INTEGER,
    height_cm    REAL,
    weight_kg    REAL,
    goal         TEXT    NOT NULL DEFAULT 'general'
                         CHECK (goal IN ('strength','hypertrophy','fat_loss','endurance','general')),
    experience   TEXT    NOT NULL DEFAULT 'beginner'
                         CHECK (experience IN ('beginner','intermediate','advanced')),
    days_per_week INTEGER,
    notes        TEXT    NOT NULL DEFAULT '',
    updated_at   TEXT    NOT NULL DEFAULT ''
  );

  -- Insert the single profile row so UPDATE always works (no INSERT needed later).
  INSERT OR IGNORE INTO profile (id) VALUES (1);

  -- ── exercises ──────────────────────────────────────────────────────────
  CREATE TABLE IF NOT EXISTS exercises (
    id           INTEGER PRIMARY KEY NOT NULL,
    name         TEXT    NOT NULL,
    muscle_group TEXT    NOT NULL,
    equipment    TEXT    NOT NULL
                         CHECK (equipment IN ('barbell','dumbbell','machine','cable','bodyweight','other')),
    is_custom    INTEGER NOT NULL DEFAULT 0 CHECK (is_custom IN (0, 1))
  );

  -- ── routines ───────────────────────────────────────────────────────────
  CREATE TABLE IF NOT EXISTS routines (
    id           INTEGER PRIMARY KEY NOT NULL,
    name         TEXT    NOT NULL,
    description  TEXT    NOT NULL DEFAULT '',
    is_active    INTEGER NOT NULL DEFAULT 0 CHECK (is_active IN (0, 1)),
    created_at   TEXT    NOT NULL
  );

  -- ── routine_days ───────────────────────────────────────────────────────
  CREATE TABLE IF NOT EXISTS routine_days (
    id           INTEGER PRIMARY KEY NOT NULL,
    routine_id   INTEGER NOT NULL REFERENCES routines(id) ON DELETE CASCADE,
    day_of_week  INTEGER NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
    label        TEXT    NOT NULL DEFAULT ''
  );

  -- ── routine_exercises ──────────────────────────────────────────────────
  CREATE TABLE IF NOT EXISTS routine_exercises (
    id               INTEGER PRIMARY KEY NOT NULL,
    routine_day_id   INTEGER NOT NULL REFERENCES routine_days(id) ON DELETE CASCADE,
    exercise_id      INTEGER NOT NULL REFERENCES exercises(id),
    order_index      INTEGER NOT NULL DEFAULT 0
  );

  -- ── routine_sets ───────────────────────────────────────────────────────
  CREATE TABLE IF NOT EXISTS routine_sets (
    id                   INTEGER PRIMARY KEY NOT NULL,
    routine_exercise_id  INTEGER NOT NULL REFERENCES routine_exercises(id) ON DELETE CASCADE,
    set_number           INTEGER NOT NULL,
    target_reps          INTEGER NOT NULL DEFAULT 10,
    target_weight_kg     REAL    NOT NULL DEFAULT 0
  );

  -- ── workout_sessions ───────────────────────────────────────────────────
  CREATE TABLE IF NOT EXISTS workout_sessions (
    id             INTEGER PRIMARY KEY NOT NULL,
    routine_day_id INTEGER REFERENCES routine_days(id) ON DELETE SET NULL,
    date           TEXT    NOT NULL,
    notes          TEXT    NOT NULL DEFAULT '',
    completed_at   TEXT
  );

  -- ── workout_sets ───────────────────────────────────────────────────────
  CREATE TABLE IF NOT EXISTS workout_sets (
    id           INTEGER PRIMARY KEY NOT NULL,
    session_id   INTEGER NOT NULL REFERENCES workout_sessions(id) ON DELETE CASCADE,
    exercise_id  INTEGER NOT NULL REFERENCES exercises(id),
    set_number   INTEGER NOT NULL,
    reps         INTEGER NOT NULL,
    weight_kg    REAL    NOT NULL DEFAULT 0,
    is_pr        INTEGER NOT NULL DEFAULT 0 CHECK (is_pr IN (0, 1)),
    completed_at TEXT    NOT NULL
  );

  -- ── Indexes ────────────────────────────────────────────────────────────
  CREATE INDEX IF NOT EXISTS idx_routine_days_routine
    ON routine_days (routine_id);

  CREATE INDEX IF NOT EXISTS idx_routine_exercises_day
    ON routine_exercises (routine_day_id);

  CREATE INDEX IF NOT EXISTS idx_routine_sets_exercise
    ON routine_sets (routine_exercise_id);

  CREATE INDEX IF NOT EXISTS idx_workout_sessions_date
    ON workout_sessions (date);

  CREATE INDEX IF NOT EXISTS idx_workout_sets_session
    ON workout_sets (session_id);

  CREATE INDEX IF NOT EXISTS idx_workout_sets_exercise
    ON workout_sets (exercise_id);
`;

// ─── Seed helper ─────────────────────────────────────────────────────────────

async function seedExercises(db: SQLite.SQLiteDatabase): Promise<void> {
  // Only seed if the table is empty (idempotent).
  const existing = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM exercises WHERE is_custom = 0'
  );
  if (existing && existing.count > 0) return;

  // Batch insert all built-in exercises in a single transaction.
  await db.withTransactionAsync(async () => {
    for (const ex of SEED_EXERCISES) {
      await db.runAsync(
        `INSERT OR IGNORE INTO exercises (id, name, muscle_group, equipment, is_custom)
         VALUES (?, ?, ?, ?, 0)`,
        ex.id,
        ex.name,
        ex.muscle_group,
        ex.equipment
      );
    }
  });
}

// ─── Migration runner ────────────────────────────────────────────────────────

/**
 * Ordered list of migrations. Index = version - 1.
 * Only SQL migrations that don't need per-row TS logic go here.
 * For migrations that need TypeScript logic (e.g. data transforms),
 * add a function call after the SQL exec inside runMigrations.
 */
const SQL_MIGRATIONS: string[] = [
  MIGRATION_V1, // version 1
];

async function runMigrations(db: SQLite.SQLiteDatabase): Promise<void> {
  // user_version is an integer stored in the DB header — free, no extra table needed.
  const versionRow = await db.getFirstAsync<{ user_version: number }>(
    'PRAGMA user_version'
  );
  const currentVersion = versionRow?.user_version ?? 0;
  const targetVersion = SQL_MIGRATIONS.length;

  if (currentVersion >= targetVersion) return;

  for (let v = currentVersion; v < targetVersion; v++) {
    const sql = SQL_MIGRATIONS[v];
    if (!sql) continue;

    await db.execAsync(sql);

    // Post-SQL logic for specific versions:
    if (v === 0) {
      // Version 1: seed the built-in exercise library.
      await seedExercises(db);
    }

    // Bump the version after each successful migration.
    await db.execAsync(`PRAGMA user_version = ${v + 1}`);
  }
}

// ─── Public API ──────────────────────────────────────────────────────────────

let _db: SQLite.SQLiteDatabase | null = null;

/**
 * Initialise the database and run pending migrations.
 *
 * This function is passed directly to SQLiteProvider's `onInit` prop.
 * SQLiteProvider opens the DB and passes the handle here — we run
 * migrations and cache the reference so getDb() works everywhere else.
 */
export async function initDatabase(db: SQLite.SQLiteDatabase): Promise<void> {
  await runMigrations(db);
  _db = db;
}

/**
 * Returns the already-open database handle.
 * Throws if called before `initDatabase()` has resolved.
 */
export function getDb(): SQLite.SQLiteDatabase {
  if (!_db) {
    throw new Error(
      'Database not initialised. Call initDatabase() before getDb().'
    );
  }
  return _db;
}

// ─── Query helpers ────────────────────────────────────────────────────────────

/**
 * Re-usable query: fetch the most recent completed sets for a given exercise.
 * Used on the active workout screen to populate "last session" data.
 *
 * @param exerciseId  The exercise to look up.
 * @param setCount    How many sets to return (matches the routine set count).
 */
export async function getLastSessionSets(
  exerciseId: number,
  setCount: number
): Promise<Array<{ set_number: number; reps: number; weight_kg: number }>> {
  const db = getDb();
  return db.getAllAsync<{ set_number: number; reps: number; weight_kg: number }>(
    `SELECT ws.set_number, ws.reps, ws.weight_kg
     FROM workout_sets ws
     JOIN workout_sessions s ON ws.session_id = s.id
     WHERE ws.exercise_id = ?
       AND s.completed_at IS NOT NULL
     ORDER BY s.date DESC, ws.set_number ASC
     LIMIT ?`,
    exerciseId,
    setCount
  );
}
