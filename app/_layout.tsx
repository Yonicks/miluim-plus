import { useEffect, useState } from 'react';
import { I18nManager } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { getHasOnboarded } from '../src/lib/storage';
import { ErrorBoundary } from '../src/components/ErrorBoundary';
import { LanguageProvider } from '../src/lib/i18n';

// Hebrew-first RTL by default, before the persisted language preference has
// been read. LanguageProvider re-checks against the stored language on boot
// and again whenever it's changed — native apps need a reload after a
// forceRTL call for layout mirroring to fully apply, which is expected.
if (!I18nManager.isRTL) {
  I18nManager.allowRTL(true);
  I18nManager.forceRTL(true);
}

export default function RootLayout() {
  const [ready, setReady] = useState(false);
  const router = useRouter();
  const segments = useSegments();

  // Gate the first render on the initial onboarding check only, to avoid a
  // splash-screen flicker on every subsequent navigation.
  useEffect(() => {
    (async () => {
      const onboarded = await getHasOnboarded();
      if (!onboarded && segments[0] !== 'onboarding') {
        router.replace('/onboarding');
      }
      setReady(true);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    })();
  }, []);

  // Re-read from storage (rather than trusting a cached boolean) on every
  // navigation. A stale cached flag here previously bounced users straight
  // back to /onboarding right after they finished it, since the flag never
  // got refreshed after onboarding.tsx flipped it in storage.
  useEffect(() => {
    if (!ready) return;
    (async () => {
      const onboarded = await getHasOnboarded();
      const inOnboarding = segments[0] === 'onboarding';
      if (!onboarded && !inOnboarding) {
        router.replace('/onboarding');
      }
    })();
  }, [ready, segments]);

  if (!ready) return null;

  return (
    <LanguageProvider>
      <ErrorBoundary>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="onboarding" />
          <Stack.Screen name="new-calculation" options={{ presentation: 'card' }} />
          <Stack.Screen name="results/[stintId]" options={{ presentation: 'card' }} />
          <Stack.Screen name="checklist/[stintId]" options={{ presentation: 'card' }} />
        </Stack>
      </ErrorBoundary>
    </LanguageProvider>
  );
}
