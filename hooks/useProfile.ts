/**
 * hooks/useProfile.ts
 *
 * React hook that manages profile loading, form state, validation, and saving.
 * Uses useSQLiteContext() — must be called inside the SQLiteProvider tree.
 */

import { useState, useEffect, useCallback } from 'react';
import { useSQLiteContext } from 'expo-sqlite';
import * as Haptics from 'expo-haptics';

import {
  type ProfileDraft,
  getProfile,
  saveProfile,
  rowToDraft,
} from '@/db/profile';

// ─── Types ───────────────────────────────────────────────────────────────────

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

export interface UseProfileReturn {
  draft: ProfileDraft | null;
  loading: boolean;
  loadError: string | null;
  saveStatus: SaveStatus;
  validationErrors: Partial<Record<keyof ProfileDraft, string>>;
  setField: <K extends keyof ProfileDraft>(key: K, value: ProfileDraft[K]) => void;
  save: () => Promise<void>;
}

// ─── Validation ──────────────────────────────────────────────────────────────

function validate(
  draft: ProfileDraft
): Partial<Record<keyof ProfileDraft, string>> {
  const errors: Partial<Record<keyof ProfileDraft, string>> = {};

  if (draft.name.trim().length === 0) {
    errors.name = 'Name is required';
  }

  if (draft.age.trim() !== '') {
    const n = Number(draft.age);
    if (isNaN(n) || n < 1 || n > 120) {
      errors.age = 'Enter a valid age (1–120)';
    }
  }

  if (draft.height_cm.trim() !== '') {
    const n = Number(draft.height_cm);
    if (isNaN(n) || n < 50 || n > 300) {
      errors.height_cm = 'Enter a valid height (50–300 cm)';
    }
  }

  if (draft.weight_kg.trim() !== '') {
    const n = Number(draft.weight_kg);
    if (isNaN(n) || n < 20 || n > 500) {
      errors.weight_kg = 'Enter a valid weight (20–500 kg)';
    }
  }

  return errors;
}

// ─── Hook ────────────────────────────────────────────────────────────────────

export function useProfile(): UseProfileReturn {
  const db = useSQLiteContext();

  const [draft, setDraft] = useState<ProfileDraft | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const [validationErrors, setValidationErrors] = useState<
    Partial<Record<keyof ProfileDraft, string>>
  >({});

  // ── Load on mount ──────────────────────────────────────────────────────────
  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setLoadError(null);
      try {
        const row = await getProfile(db);
        if (!cancelled) setDraft(rowToDraft(row));
      } catch (e) {
        if (!cancelled) {
          setLoadError(e instanceof Error ? e.message : String(e));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [db]);

  // ── Field update ──────────────────────────────────────────────────────────
  const setField = useCallback(
    <K extends keyof ProfileDraft>(key: K, value: ProfileDraft[K]) => {
      setDraft((prev) => (prev ? { ...prev, [key]: value } : prev));
      // Clear the validation error for this field immediately on change.
      setValidationErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
      // If the user edits after a successful save, reset the status indicator.
      setSaveStatus((prev) => (prev === 'saved' ? 'idle' : prev));
    },
    []
  );

  // ── Save ──────────────────────────────────────────────────────────────────
  const save = useCallback(async () => {
    if (!draft) return;

    const errors = validate(draft);
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    setSaveStatus('saving');
    try {
      await saveProfile(db, draft);
      setSaveStatus('saved');
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      // Auto-reset to idle after 2 s so the button returns to its default state.
      setTimeout(() => {
        setSaveStatus((prev) => (prev === 'saved' ? 'idle' : prev));
      }, 2000);
    } catch (e) {
      setSaveStatus('error');
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  }, [db, draft]);

  return {
    draft,
    loading,
    loadError,
    saveStatus,
    validationErrors,
    setField,
    save,
  };
}
