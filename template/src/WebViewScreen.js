import { useEffect, useRef } from 'react';
import { ActivityIndicator, BackHandler, Platform, StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';

import ErrorScreen from './ErrorScreen';
import { handleNavigation } from './links';

export default function WebViewScreen({ url, backgroundColor }) {
  const webView = useRef(null);
  const canGoBack = useRef(false);

  // Botão voltar do Android navega no site antes de fechar o app.
  useEffect(() => {
    if (Platform.OS !== 'android') return undefined;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!canGoBack.current) return false;
      webView.current?.goBack();
      return true;
    });
    return () => subscription.remove();
  }, []);

  const trackHistory = ({ canGoBack: value }) => {
    canGoBack.current = value;
  };

  return (
    <WebView
      ref={webView}
      source={{ uri: url }}
      style={{ backgroundColor }}
      originWhitelist={['*']}
      onShouldStartLoadWithRequest={handleNavigation}
      onNavigationStateChange={trackHistory}
      onLoadProgress={({ nativeEvent }) => trackHistory(nativeEvent)}
      setSupportMultipleWindows={false}
      allowsBackForwardNavigationGestures
      allowsInlineMediaPlayback
      startInLoadingState
      renderLoading={() => (
        <View style={[StyleSheet.absoluteFill, styles.center, { backgroundColor }]}>
          <ActivityIndicator size="large" color="#888888" />
        </View>
      )}
      renderError={() => <ErrorScreen onRetry={() => webView.current?.reload()} />}
    />
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
});
