import { useEffect, useState } from 'react';
import { I18nManager } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { getHasOnboarded } from '../src/lib/storage';

// Hebrew-first RTL. Native apps need a reload after the first forceRTL call —
// that's expected and only affects the very first cold start post-install.
if (!I18nManager.isRTL) {
  I18nManager.allowRTL(true);
  I18nManager.forceRTL(true);
}

export default function RootLayout() {
  const [ready, setReady] = useState(false);
  const [hasOnboarded, setHasOnboarded] = useState(false);
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    (async () => {
      const onboarded = await getHasOnboarded();
      setHasOnboarded(onboarded);
      setReady(true);
    })();
  }, []);

  useEffect(() => {
    if (!ready) return;
    const inOnboarding = segments[0] === 'onboarding';
    if (!hasOnboarded && !inOnboarding) {
      router.replace('/onboarding');
    }
  }, [ready, hasOnboarded, segments]);

  if (!ready) return null;

  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="new-calculation" options={{ presentation: 'card' }} />
        <Stack.Screen name="results/[stintId]" options={{ presentation: 'card' }} />
        <Stack.Screen name="checklist/[stintId]" options={{ presentation: 'card' }} />
      </Stack>
    </>
  );
}
