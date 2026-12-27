import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { WebView } from 'react-native-webview';

// The app shows the live site, so a change to the site reaches phones without a new build.
const SITE = 'https://www.streetcollective.co/';
const OWN_HOSTS = ['streetcollective.co', 'www.streetcollective.co'];

const hostOf = (url) => (url.match(/^https?:\/\/([^/:?#]+)/i)?.[1] ?? '').toLowerCase();
const openOutside = (url) => Linking.openURL(url).catch(() => {});

export default function App() {
  const web = useRef(null);
  const [failed, setFailed] = useState(false);

  // Instagram, WhatsApp, Partiful, the team form and maps open in their own apps or Safari.
  const stayOrLeave = useCallback(({ url, isTopFrame }) => {
    if (isTopFrame === false || url.startsWith('about:') || OWN_HOSTS.includes(hostOf(url))) return true;
    openOutside(url);
    return false;
  }, []);

  return (
    <SafeAreaProvider style={styles.fill}>
      <StatusBar style="light" />
      <SafeAreaView style={styles.fill} edges={['top']}>
        {failed ? (
          <View style={styles.center}>
            <Text style={styles.text}>Can't reach The Street Collective. Check your connection.</Text>
            <Pressable accessibilityRole="button" style={styles.button} onPress={() => setFailed(false)}>
              <Text style={styles.buttonText}>Try again</Text>
            </Pressable>
          </View>
        ) : (
          <WebView
            ref={web}
            source={{ uri: SITE }}
            style={styles.fill}
            originWhitelist={['*']}
            onShouldStartLoadWithRequest={stayOrLeave}
            onOpenWindow={({ nativeEvent }) => openOutside(nativeEvent.targetUrl)}
            onError={() => setFailed(true)}
            onHttpError={({ nativeEvent }) => {
              if (nativeEvent.statusCode >= 500 && hostOf(nativeEvent.url) === hostOf(SITE)) setFailed(true);
            }}
            onContentProcessDidTerminate={() => web.current?.reload()}
            allowsInlineMediaPlayback
            mediaPlaybackRequiresUserAction={false}
            allowsBackForwardNavigationGestures
            pullToRefreshEnabled
            startInLoadingState
            renderLoading={() => (
              <View style={[StyleSheet.absoluteFill, styles.center]}>
                <ActivityIndicator color="#fff" />
              </View>
            )}
          />
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: '#000' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, backgroundColor: '#000' },
  text: { color: '#fff', fontSize: 16, lineHeight: 24, textAlign: 'center', marginBottom: 24 },
  button: { borderWidth: 1, borderColor: '#fff', paddingVertical: 14, paddingHorizontal: 28 },
  buttonText: { color: '#fff', fontSize: 12, letterSpacing: 2, textTransform: 'uppercase' },
});
