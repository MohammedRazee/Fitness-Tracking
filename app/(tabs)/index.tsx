/**
 * app/(tabs)/index.tsx — Today / Home screen
 *
 * Currently acts as a DB initialisation verifier.
 * Queries schema version and exercise count from SQLite to confirm
 * that migrations ran and the seed library was inserted correctly.
 *
 * Will be replaced with the real Today screen in Build Order step 5.
 */

import { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSQLiteContext } from 'expo-sqlite';

interface DBStatus {
  schemaVersion: number;
  exerciseCount: number;
}

export default function TodayScreen() {
  const db = useSQLiteContext();
  const [status, setStatus] = useState<DBStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function checkDb() {
      try {
        const versionRow = await db.getFirstAsync<{ user_version: number }>(
          'PRAGMA user_version'
        );
        const countRow = await db.getFirstAsync<{ count: number }>(
          'SELECT COUNT(*) as count FROM exercises'
        );

        if (!cancelled) {
          setStatus({
            schemaVersion: versionRow?.user_version ?? 0,
            exerciseCount: countRow?.count ?? 0,
          });
        }
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : String(e));
        }
      }
    }

    void checkDb();
    return () => { cancelled = true; };
  }, [db]);

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>GymTracker</Text>
      <Text style={styles.subtitle}>DB Initialisation Check</Text>

      {status === null && error === null && (
        <View style={styles.row}>
          <ActivityIndicator color="#4FC3F7" />
          <Text style={styles.loading}>Querying database…</Text>
        </View>
      )}

      {error !== null && (
        <View style={styles.errorBox}>
          <Text style={styles.errorTitle}>❌ DB Error</Text>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {status !== null && (
        <View style={styles.card}>
          <Row
            label="DB schema version"
            value={String(status.schemaVersion)}
            ok={status.schemaVersion === 1}
            expected="1"
          />
          <View style={styles.divider} />
          <Row
            label="Exercises loaded"
            value={String(status.exerciseCount)}
            ok={status.exerciseCount === 103}
            expected="103"
          />
          <View style={styles.divider} />
          <Text style={styles.summary}>
            {status.schemaVersion === 1 && status.exerciseCount === 103
              ? '✅  DB initialised correctly'
              : '⚠️  Unexpected values — check migration / seed'}
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
}

// ─── Row component ────────────────────────────────────────────────────────────

interface RowProps {
  label: string;
  value: string;
  ok: boolean;
  expected: string;
}

function Row({ label, value, ok, expected }: RowProps) {
  return (
    <View style={styles.rowItem}>
      <Text style={styles.rowLabel}>{label}</Text>
      <View style={styles.rowRight}>
        <Text style={[styles.rowValue, ok ? styles.valueOk : styles.valueBad]}>
          {value}
        </Text>
        {!ok && (
          <Text style={styles.expected}>(expected {expected})</Text>
        )}
      </View>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 4,
  },
  subtitle: {
    color: '#888',
    fontSize: 14,
    marginBottom: 32,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  loading: {
    color: '#888',
    fontSize: 15,
  },
  card: {
    backgroundColor: '#1E1E1E',
    borderRadius: 14,
    padding: 20,
    width: '100%',
    maxWidth: 360,
    borderWidth: 1,
    borderColor: '#2A2A2A',
  },
  rowItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 10,
  },
  rowLabel: {
    color: '#AAAAAA',
    fontSize: 14,
    flex: 1,
  },
  rowRight: {
    alignItems: 'flex-end',
  },
  rowValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  valueOk: {
    color: '#4FC3F7',
  },
  valueBad: {
    color: '#FF6B6B',
  },
  expected: {
    color: '#888',
    fontSize: 11,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: '#2A2A2A',
  },
  summary: {
    color: '#CCCCCC',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 14,
  },
  errorBox: {
    backgroundColor: '#2A1A1A',
    borderRadius: 14,
    padding: 20,
    width: '100%',
    maxWidth: 360,
    borderWidth: 1,
    borderColor: '#FF6B6B40',
  },
  errorTitle: {
    color: '#FF6B6B',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  errorText: {
    color: '#AAAAAA',
    fontSize: 13,
    fontFamily: 'monospace',
  },
});
