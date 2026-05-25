/**
 * app/(tabs)/routines.tsx — Routines screen (stub).
 * Full implementation: Build Order step 3.
 */

import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function RoutinesScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.placeholder}>Routines — coming soon</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212', alignItems: 'center', justifyContent: 'center' },
  placeholder: { color: '#888', fontSize: 16 },
});
