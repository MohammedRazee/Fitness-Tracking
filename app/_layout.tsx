/**
 * app/_layout.tsx — Root layout.
 *
 * Wraps the whole app in SQLiteProvider so every screen
 * can access the DB via useSQLiteContext().
 * initDatabase() is passed as the onInit callback — it runs
 * migrations and seeds exercises exactly once.
 */

import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { initDatabase } from '@/db/schema';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { Suspense } from 'react';

function LoadingFallback() {
  return (
    <View style={styles.loading}>
      <ActivityIndicator size="large" />
    </View>
  );
}

export default function RootLayout() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <SQLiteProvider
        databaseName="gymtracker.db"
        onInit={initDatabase}
        useSuspense
      >
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="routine/[id]" />
          <Stack.Screen name="workout/[id]" />
          <Stack.Screen name="import" />
        </Stack>
      </SQLiteProvider>
    </Suspense>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
