/**
 * components/ProfileForm.tsx
 *
 * Pure presentational component for the user profile form.
 * No DB access, no hooks beyond basic RN hooks.
 * All state flows in via props; changes flow out via onChangeField / onSave.
 */

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

import type { ProfileDraft, GoalType, ExperienceType } from '@/db/profile';
import type { SaveStatus } from '@/hooks/useProfile';

// ─── Colour tokens ────────────────────────────────────────────────────────────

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
} as const;

// ─── Prop types ───────────────────────────────────────────────────────────────

interface ProfileFormProps {
  draft: ProfileDraft;
  validationErrors: Partial<Record<keyof ProfileDraft, string>>;
  saveStatus: SaveStatus;
  onChangeField: <K extends keyof ProfileDraft>(key: K, value: ProfileDraft[K]) => void;
  onSave: () => void;
}

// ─── Goal options ─────────────────────────────────────────────────────────────

const GOAL_OPTIONS: { value: GoalType; label: string }[] = [
  { value: 'strength',    label: 'Strength'    },
  { value: 'hypertrophy', label: 'Hypertrophy' },
  { value: 'fat_loss',    label: 'Fat Loss'    },
  { value: 'endurance',   label: 'Endurance'   },
  { value: 'general',     label: 'General'     },
];

const EXPERIENCE_OPTIONS: { value: ExperienceType; label: string }[] = [
  { value: 'beginner',     label: 'Beginner'     },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced',     label: 'Advanced'     },
];

const DAYS = [1, 2, 3, 4, 5, 6, 7] as const;

// ─── Sub-components ───────────────────────────────────────────────────────────

function SectionHeader({ title }: { title: string }) {
  return <Text style={styles.sectionHeader}>{title}</Text>;
}

interface FieldRowProps {
  label: string;
  error?: string;
  children: React.ReactNode;
}
function FieldRow({ label, error, children }: FieldRowProps) {
  return (
    <View style={styles.fieldRow}>
      <Text style={styles.fieldLabel}>{label}</Text>
      {children}
      {error ? <Text style={styles.fieldError}>{error}</Text> : null}
    </View>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function ProfileForm({
  draft,
  validationErrors,
  saveStatus,
  onChangeField,
  onSave,
}: ProfileFormProps) {
  // ── Save button appearance ────────────────────────────────────────────────
  const saveDisabled = saveStatus === 'saving';

  let saveBg: string = C.accent;
  let saveLabel = 'Save Profile';
  if (saveStatus === 'saving') { saveBg = '#2A2A2A'; saveLabel = ''; }
  if (saveStatus === 'saved')  { saveBg = C.success; saveLabel = 'Saved ✓'; }
  if (saveStatus === 'error')  { saveBg = C.error;   saveLabel = 'Save failed — try again'; }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior="height">
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* ── About You ─────────────────────────────────────────────────── */}
        <SectionHeader title="About You" />

        <FieldRow label="Name" error={validationErrors.name}>
          <TextInput
            style={[styles.input, validationErrors.name ? styles.inputError : null]}
            value={draft.name}
            onChangeText={(v) => onChangeField('name', v)}
            placeholder="Your name"
            placeholderTextColor={C.textMuted}
            autoCapitalize="words"
            returnKeyType="next"
          />
        </FieldRow>

        <FieldRow label="Age" error={validationErrors.age}>
          <TextInput
            style={[styles.input, validationErrors.age ? styles.inputError : null]}
            value={draft.age}
            onChangeText={(v) => onChangeField('age', v)}
            placeholder="e.g. 28"
            placeholderTextColor={C.textMuted}
            keyboardType="number-pad"
            maxLength={3}
            returnKeyType="next"
          />
        </FieldRow>

        {/* ── Body ──────────────────────────────────────────────────────── */}
        <SectionHeader title="Body" />

        <FieldRow label="Height (cm)" error={validationErrors.height_cm}>
          <TextInput
            style={[styles.input, validationErrors.height_cm ? styles.inputError : null]}
            value={draft.height_cm}
            onChangeText={(v) => onChangeField('height_cm', v)}
            placeholder="e.g. 175"
            placeholderTextColor={C.textMuted}
            keyboardType="decimal-pad"
            returnKeyType="next"
          />
        </FieldRow>

        <FieldRow label="Weight (kg)" error={validationErrors.weight_kg}>
          <TextInput
            style={[styles.input, validationErrors.weight_kg ? styles.inputError : null]}
            value={draft.weight_kg}
            onChangeText={(v) => onChangeField('weight_kg', v)}
            placeholder="e.g. 80"
            placeholderTextColor={C.textMuted}
            keyboardType="decimal-pad"
            returnKeyType="next"
          />
        </FieldRow>

        {/* ── Goal ──────────────────────────────────────────────────────── */}
        <SectionHeader title="Goal" />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.pillRow}
        >
          {GOAL_OPTIONS.map((opt) => {
            const selected = draft.goal === opt.value;
            return (
              <TouchableOpacity
                key={opt.value}
                style={[styles.pill, selected ? styles.pillSelected : styles.pillUnselected]}
                onPress={() => onChangeField('goal', opt.value)}
                activeOpacity={0.7}
              >
                <Text style={[styles.pillText, selected ? styles.pillTextSelected : styles.pillTextUnselected]}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* ── Experience ────────────────────────────────────────────────── */}
        <SectionHeader title="Experience" />
        <View style={styles.pillRow}>
          {EXPERIENCE_OPTIONS.map((opt) => {
            const selected = draft.experience === opt.value;
            return (
              <TouchableOpacity
                key={opt.value}
                style={[styles.pill, selected ? styles.pillSelected : styles.pillUnselected]}
                onPress={() => onChangeField('experience', opt.value)}
                activeOpacity={0.7}
              >
                <Text style={[styles.pillText, selected ? styles.pillTextSelected : styles.pillTextUnselected]}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* ── Days / Week ───────────────────────────────────────────────── */}
        <SectionHeader title="Days / Week" />
        <View style={styles.daysRow}>
          {DAYS.map((d) => {
            const selected = draft.days_per_week === d;
            return (
              <TouchableOpacity
                key={d}
                style={[styles.dayButton, selected ? styles.dayButtonSelected : styles.dayButtonUnselected]}
                onPress={() => onChangeField('days_per_week', d)}
                activeOpacity={0.7}
              >
                <Text style={[styles.dayText, selected ? styles.dayTextSelected : styles.dayTextUnselected]}>
                  {d}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* ── Notes ─────────────────────────────────────────────────────── */}
        <SectionHeader title="Notes for AI Coach" />
        <TextInput
          style={styles.notesInput}
          value={draft.notes}
          onChangeText={(v) => onChangeField('notes', v)}
          placeholder="Injuries, preferences, equipment available…"
          placeholderTextColor={C.textMuted}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />

        {/* ── Save button ────────────────────────────────────────────────── */}
        <TouchableOpacity
          style={[styles.saveButton, { backgroundColor: saveBg }, saveDisabled && styles.saveButtonDisabled]}
          onPress={onSave}
          disabled={saveDisabled}
          activeOpacity={0.8}
        >
          {saveStatus === 'saving' ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.saveButtonText}>{saveLabel}</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  flex: { flex: 1 },

  scrollContent: {
    padding: 16,
    paddingBottom: 48,
  },

  // Section headers
  sectionHeader: {
    color: C.textSub,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginTop: 24,
    marginBottom: 8,
  },

  // Field rows
  fieldRow: {
    marginBottom: 12,
  },
  fieldLabel: {
    color: C.textSub,
    fontSize: 13,
    marginBottom: 6,
  },
  fieldError: {
    color: C.error,
    fontSize: 12,
    marginTop: 4,
  },

  // Text inputs
  input: {
    backgroundColor: C.bgInput,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: C.textPrimary,
    fontSize: 15,
  },
  inputError: {
    borderColor: C.error,
  },

  // Pill selector
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 4,
  },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  pillSelected: {
    backgroundColor: C.accentDim,
    borderColor: C.accent,
  },
  pillUnselected: {
    backgroundColor: 'transparent',
    borderColor: C.border,
  },
  pillText: {
    fontSize: 13,
    fontWeight: '500',
  },
  pillTextSelected: {
    color: C.accent,
  },
  pillTextUnselected: {
    color: C.textMuted,
  },

  // Days per week
  daysRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 4,
  },
  dayButton: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayButtonSelected: {
    backgroundColor: C.accent,
  },
  dayButtonUnselected: {
    backgroundColor: C.bgInput,
  },
  dayText: {
    fontSize: 15,
    fontWeight: '600',
  },
  dayTextSelected: {
    color: '#fff',
  },
  dayTextUnselected: {
    color: C.textMuted,
  },

  // Notes
  notesInput: {
    backgroundColor: C.bgInput,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: C.textPrimary,
    fontSize: 15,
    minHeight: 100,
    marginBottom: 4,
  },

  // Save button
  saveButton: {
    marginTop: 28,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
