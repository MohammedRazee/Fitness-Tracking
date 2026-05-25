/**
 * app/import.tsx — Import AI response screen (stub).
 * Full implementation: AI Export/Import Protocol section of CLAUDE.md.
 */

import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ImportScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.placeholder}>Import AI response — coming soon</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#121212', alignItems: 'center', justifyContent: 'center' },
  placeholder: { color: '#888', fontSize: 16 },
});
