import { StatusBar } from 'expo-status-bar';
import { StyleSheet } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import config from './src/config';
import WebViewScreen from './src/WebViewScreen';

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={[styles.container, { backgroundColor: config.backgroundColor }]}>
        <StatusBar style={config.statusBarStyle} />
        <WebViewScreen url={config.url} backgroundColor={config.backgroundColor} />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});
