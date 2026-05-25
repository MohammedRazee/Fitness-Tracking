/**
 * app/(tabs)/coach.tsx — AI Coach screen (stub).
 * Full implementation: Build Order step 9.
 */

import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function CoachScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.placeholder}>AI Coach — coming soon</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212', alignItems: 'center', justifyContent: 'center' },
  placeholder: { color: '#888', fontSize: 16 },
});
