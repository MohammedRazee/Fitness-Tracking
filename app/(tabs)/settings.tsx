/**
 * app/(tabs)/settings.tsx — Profile screen (Build Order Step 2).
 *
 * Thin glue layer: loads profile via useProfile(), delegates all UI
 * to ProfileForm. Settings beyond the profile (units, API keys, etc.)
 * are added in Build Order step 10.
 */

import { useState } from 'react';
import {
  View,
  Text,
  ActivityIndicator,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useProfile } from '@/hooks/useProfile';
import { ProfileForm } from '@/components/ProfileForm';

const C = {
  bgScreen:    '#121212',
  accent:      '#4FC3F7',
  textPrimary: '#FFFFFF',
  textSub:     '#AAAAAA',
  error:       '#FF6B6B',
  errorBg:     '#2A1A1A',
  errorBorder: '#FF6B6B40',
} as const;

export default function SettingsScreen() {
  // reloadKey forces ProfileForm to remount, re-triggering useProfile's load effect.
  const [reloadKey, setReloadKey] = useState(0);

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Profile</Text>
      <ProfileScreenBody key={reloadKey} onRetry={() => setReloadKey((k) => k + 1)} />
    </SafeAreaView>
  );
}

// ─── Body is a separate component so key= remounts re-triggers useProfile ────

interface BodyProps {
  onRetry: () => void;
}

function ProfileScreenBody({ onRetry }: BodyProps) {
  const { draft, loading, loadError, saveStatus, validationErrors, setField, save } =
    useProfile();

  if (loading) {
    return (
      <View style={styles.centred}>
        <ActivityIndicator size="large" color={C.accent} />
      </View>
    );
  }

  if (loadError) {
    return (
      <View style={styles.centred}>
        <View style={styles.errorCard}>
          <Text style={styles.errorTitle}>Could not load profile</Text>
          <Text style={styles.errorMsg}>{loadError}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={onRetry} activeOpacity={0.7}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (!draft) return null;

  return (
    <ProfileForm
      draft={draft}
      validationErrors={validationErrors}
      saveStatus={saveStatus}
      onChangeField={setField}
      onSave={save}
    />
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.bgScreen,
  },
  header: {
    color: C.textPrimary,
    fontSize: 24,
    fontWeight: '700',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 4,
  },
  centred: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  errorCard: {
    backgroundColor: C.errorBg,
    borderWidth: 1,
    borderColor: C.errorBorder,
    borderRadius: 14,
    padding: 20,
    alignItems: 'center',
    width: '100%',
    maxWidth: 340,
  },
  errorTitle: {
    color: C.error,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 6,
  },
  errorMsg: {
    color: C.textSub,
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 16,
  },
  retryBtn: {
    backgroundColor: C.accent,
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 10,
  },
  retryText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
});
