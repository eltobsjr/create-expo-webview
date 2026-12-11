import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function ErrorScreen({ onRetry }) {
  return (
    <View style={[StyleSheet.absoluteFill, styles.container]}>
      <Text style={styles.title}>Não foi possível carregar</Text>
      <Text style={styles.message}>Verifique sua conexão e tente de novo.</Text>
      <Pressable style={styles.button} onPress={onRetry} accessibilityRole="button">
        <Text style={styles.buttonText}>Tentar novamente</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: '#ffffff' },
  title: { fontSize: 18, fontWeight: '600', color: '#111111' },
  message: { marginTop: 8, textAlign: 'center', color: '#555555' },
  button: { marginTop: 24, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8, backgroundColor: '#111111' },
  buttonText: { color: '#ffffff', fontWeight: '600' },
});
