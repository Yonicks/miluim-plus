import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, Pressable, Switch, Linking, Share } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { colors, spacing, typography } from '../../src/theme';
import { getIsPremium, getRemindersEnabled, setRemindersEnabled } from '../../src/lib/storage';
import { purchaseRemoveAds } from '../../src/lib/purchases';
import { useI18n } from '../../src/lib/i18n';
import { showAlert } from '../../src/lib/alert';

const PRIVACY_POLICY_URL = 'https://example.com/miluim-plus/privacy'; // TODO: replace with the real hosted page before submission
const CONTACT_EMAIL = 'feedback@example.com'; // TODO: replace with a real support inbox
const BTL_SOURCE_URL =
  'https://www.btl.gov.il/benefits/Reserve_Service/Pages/%D7%A9%D7%99%D7%A2%D7%95%D7%A8%D7%99%20%D7%94%D7%A7%D7%A6%D7%91%D7%94.aspx';

export default function Settings() {
  const { t, language, setLanguage } = useI18n();
  const [isPremium, setIsPremium] = useState(false);
  const [remindersOn, setRemindersOn] = useState(true);

  useFocusEffect(
    useCallback(() => {
      getIsPremium().then(setIsPremium);
      getRemindersEnabled().then(setRemindersOn);
    }, [])
  );

  async function handleToggleReminders(value: boolean) {
    setRemindersOn(value);
    await setRemindersEnabled(value);
  }

  async function handleToggleLanguage() {
    const next = language === 'he' ? 'en' : 'he';
    await setLanguage(next);
    showAlert(t('onboarding.title'), t('onboarding.restartNotice'));
  }

  async function handleUpgrade() {
    const ok = await purchaseRemoveAds();
    if (ok) {
      setIsPremium(true);
      showAlert(t('settings.upgradeThanksTitle'), t('settings.upgradeThanksBody'));
    }
  }

  async function handleShare() {
    try {
      await Share.share({ message: t('settings.shareMessage') });
    } catch (e) {
      // e.g. no native share sheet on this platform/browser — nothing to recover, just don't crash.
      console.warn('[settings] share failed', e);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('settings.title')}</Text>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        {!isPremium && (
          <View style={styles.upgradeCard}>
            <View>
              <Text style={styles.upgradeTitle}>{t('settings.freeTierTitle')}</Text>
              <Text style={styles.upgradeSub}>{t('settings.freeTierSub')}</Text>
            </View>
            <Pressable onPress={handleUpgrade} style={styles.upgradeBtn} accessibilityRole="button">
              <Text style={styles.upgradeBtnText}>{t('settings.upgrade')}</Text>
            </Pressable>
          </View>
        )}

        <Text style={styles.sectionTitle}>{t('settings.general')}</Text>
        <SettingsRow
          label={t('settings.language')}
          value={t(language === 'he' ? 'lang.he' : 'lang.en')}
          onPress={handleToggleLanguage}
        />
        <SettingsRow
          label={t('settings.reminders')}
          right={<Switch value={remindersOn} onValueChange={handleToggleReminders} accessibilityLabel={t('settings.reminders')} />}
        />
        <SettingsRow label={t('settings.shareApp')} onPress={handleShare} />

        <Text style={styles.sectionTitle}>{t('settings.infoSection')}</Text>
        <SettingsRow label={t('settings.dataSources')} onPress={() => Linking.openURL(BTL_SOURCE_URL)} />
        <SettingsRow label={t('settings.privacyPolicy')} onPress={() => Linking.openURL(PRIVACY_POLICY_URL)} />
        <SettingsRow label={t('settings.contact')} onPress={() => Linking.openURL(`mailto:${CONTACT_EMAIL}`)} last />
      </ScrollView>
    </SafeAreaView>
  );
}

function SettingsRow({
  label,
  value,
  right,
  onPress,
  last,
}: {
  label: string;
  value?: string;
  right?: React.ReactNode;
  onPress?: () => void;
  last?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      // Only truly non-interactive rows (no row-level tap AND no custom
      // `right` control) should report as disabled — marking a row
      // aria-disabled just because it delegates interaction to a child
      // (e.g. the reminders Switch) would make that child unreachable to
      // assistive tech and to any tooling that respects aria-disabled
      // inheritance, even though it's fully operable.
      disabled={!onPress && !right}
      accessibilityRole={onPress ? 'button' : undefined}
      style={[styles.row, last && { borderBottomWidth: 0 }]}
    >
      <Text style={styles.rowLabel}>{label}</Text>
      {right ?? <Text style={styles.rowValue}>{value ? `${value} ›` : '›'}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.paper },
  header: { paddingHorizontal: spacing.xl, paddingTop: spacing.sm, paddingBottom: spacing.md },
  title: { ...typography.h2 },
  content: { paddingHorizontal: spacing.xl, paddingBottom: 40 },
  upgradeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FBF6EA',
    borderWidth: 1,
    borderColor: '#EFDDA9',
    borderRadius: 16,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  upgradeTitle: { fontWeight: '800', fontSize: 13.5 },
  upgradeSub: { fontSize: 11.5, color: colors.inkSoft, marginTop: 2, fontWeight: '500' },
  upgradeBtn: { backgroundColor: colors.goldDeep, borderRadius: 10, paddingVertical: 10, paddingHorizontal: 16 },
  upgradeBtnText: { color: '#fff', fontWeight: '800', fontSize: 12 },
  sectionTitle: {
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    color: colors.inkFaint,
    fontWeight: '800',
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.lineSoft,
  },
  rowLabel: { fontSize: 13.5, fontWeight: '600', color: colors.ink },
  rowValue: { fontSize: 12.5, fontWeight: '600', color: colors.inkFaint },
});
