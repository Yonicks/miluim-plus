import React from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '../src/components/Button';
import { DisclaimerChip } from '../src/components/DisclaimerChip';
import { SegmentedControl } from '../src/components/SegmentedControl';
import { colors, spacing, typography } from '../src/theme';
import { setHasOnboarded } from '../src/lib/storage';
import { useI18n, Language } from '../src/lib/i18n';

export default function Onboarding() {
  const router = useRouter();
  const { language, setLanguage, t } = useI18n();

  async function handleContinue() {
    await setHasOnboarded(true);
    router.replace('/(tabs)');
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.content}>
        <View style={styles.icon}>
          <Text style={styles.iconText}>{t('onboarding.iconText')}</Text>
        </View>
        <Text style={styles.title}>{t('onboarding.title')}</Text>
        <Text style={styles.pitch}>{t('onboarding.pitch')}</Text>

        <SegmentedControl<Language>
          value={language}
          onChange={setLanguage}
          options={[
            { value: 'he', label: t('lang.he') },
            { value: 'en', label: t('lang.en') },
          ]}
        />

        <DisclaimerChip center text={t('onboarding.disclaimer')} />
      </View>
      <View style={styles.footer}>
        <Button title={t('onboarding.continue')} onPress={handleContinue} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.paper },
  content: { flex: 1, paddingHorizontal: spacing.xl, paddingTop: 72 },
  icon: {
    width: 72,
    height: 72,
    borderRadius: 19,
    backgroundColor: colors.brandDeep,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: spacing.xl,
  },
  iconText: { color: '#fff', fontSize: 24, fontWeight: '800' },
  title: { ...typography.h1, textAlign: 'center', marginBottom: spacing.sm },
  pitch: {
    ...typography.body,
    color: colors.inkSoft,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: spacing.xxl,
  },
  footer: { padding: spacing.xl, paddingBottom: spacing.xxl },
});
