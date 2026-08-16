import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, Pressable } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button } from '../../src/components/Button';
import { Card } from '../../src/components/Card';
import { DisclaimerChip } from '../../src/components/DisclaimerChip';
import { Badge } from '../../src/components/Badge';
import { colors, spacing, typography } from '../../src/theme';
import { getStint, saveStint, getIsPremium, Stint } from '../../src/lib/storage';
import { getDraftStint } from '../../src/lib/draftStore';
import { shareStintSummary } from '../../src/lib/export';
import { useI18n } from '../../src/lib/i18n';
import { showAlert } from '../../src/lib/alert';

export default function Results() {
  const { stintId } = useLocalSearchParams<{ stintId: string }>();
  const router = useRouter();
  const { t, language } = useI18n();
  const numberLocale = language === 'he' ? 'he-IL' : 'en-US';
  const [stint, setStint] = useState<Stint | null>(null);
  const [breakdownUnlocked, setBreakdownUnlocked] = useState(false);
  const [isPremium, setIsPremium] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    (async () => {
      const isDraft = stintId?.startsWith('draft-');
      const loaded = isDraft ? getDraftStint() : await getStint(stintId ?? '');
      setStint(loaded ?? null);
      setIsPremium(await getIsPremium());
    })();
  }, [stintId]);

  if (!stint) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={styles.empty}>{t('results.notFound')}</Text>
      </SafeAreaView>
    );
  }

  async function handleSave() {
    if (!stint) return;
    const result = await saveStint(stint);
    if (result.ok) {
      setSaved(true);
      showAlert(t('results.savedAlertTitle'), t('results.savedAlertBody'));
    } else if (result.reason === 'free_tier_limit') {
      showAlert(t('results.upgradeRequiredTitle'), t('results.upgradeRequiredBody'), [
        { text: t('results.maybeLater'), style: 'cancel' },
        { text: t('results.upgrade'), onPress: () => router.push('/(tabs)/settings') },
      ]);
    }
  }

  function handleUnlockBreakdown() {
    // TODO(AdMob): replace with a real RewardedAd load/show flow (react-native-google-mobile-ads).
    // Rewarded ads can't be exercised in this sandbox — this simulates the "reward earned" callback
    // so the rest of the UI can be built and tested against it now.
    showAlert(t('results.rewardedAdTitle'), t('results.rewardedAdBody'), [
      { text: t('common.close') },
      { text: t('results.rewardedAdSimulate'), onPress: () => setBreakdownUnlocked(true) },
    ]);
  }

  async function handleExport() {
    if (!stint) return;
    if (!isPremium) {
      showAlert(t('results.exportPremiumTitle'), t('results.exportPremiumBody'), [
        { text: t('results.maybeLater'), style: 'cancel' },
        { text: t('results.upgrade'), onPress: () => router.push('/(tabs)/settings') },
      ]);
      return;
    }
    await shareStintSummary(stint);
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel={t('common.back')} hitSlop={12}>
          <Text style={styles.back}>›</Text>
        </Pressable>
        <Text style={styles.title}>{t('results.title')}</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.headline}>
          <Text style={styles.amount}>₪{Math.round(stint.totalNIS).toLocaleString(numberLocale)}</Text>
          <Text style={styles.amountLabel}>{t('results.amountLabel', { days: stint.serviceDays })}</Text>
        </View>

        <DisclaimerChip center text={t('results.disclaimer')} />

        {/* TODO(AdMob): BannerAd unit goes here — results screen only, per the product spec. */}
        <View style={styles.adPlaceholder}>
          <Text style={styles.adPlaceholderText}>{t('results.adBannerPlaceholder')}</Text>
        </View>

        <Card>
          {stint.breakdown.map((line, i) => (
            <View key={i} style={[styles.breakdownRow, i === stint.breakdown.length - 1 && { borderBottomWidth: 0 }]}>
              <Text style={styles.breakdownLabel}>{t(`breakdown.${line.kind}`, { days: line.days ?? '' })}</Text>
              <Text style={[styles.breakdownValue, !breakdownUnlocked && styles.blurred]}>
                {line.amount.toLocaleString(numberLocale)}
              </Text>
            </View>
          ))}
          {!breakdownUnlocked && (
            <Pressable onPress={handleUnlockBreakdown} style={styles.lockCta} accessibilityRole="button">
              <Text style={styles.lockCtaText}>{t('results.unlockBreakdown')}</Text>
            </Pressable>
          )}
        </Card>

        <Button
          title={saved ? t('results.saved') : t('results.save')}
          variant="secondary"
          onPress={handleSave}
          disabled={saved}
        />

        <View style={styles.exportRow}>
          <Pressable onPress={handleExport} style={styles.exportPressable} accessibilityRole="button">
            <Badge label={t('results.premiumBadge')} tone="premium" />
            <Text style={styles.exportText}>{t('results.exportShare')}</Text>
          </Pressable>
        </View>

        {saved && (
          <Button
            title={t('results.checklistCta')}
            variant="ghost"
            onPress={() => router.push(`/checklist/${stint.id}`)}
          />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.paper },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  back: { fontSize: 26, color: colors.inkSoft },
  title: { ...typography.h2 },
  content: { paddingHorizontal: spacing.xl, paddingBottom: 40 },
  headline: { alignItems: 'center', paddingVertical: spacing.xl },
  amount: { ...typography.headlineAmount },
  amountLabel: { ...typography.bodySoft, marginTop: 4 },
  adPlaceholder: {
    borderWidth: 1,
    borderColor: '#EEE1C4',
    backgroundColor: '#FCF6E9',
    borderRadius: 16,
    padding: 14,
    marginVertical: spacing.lg,
    alignItems: 'center',
  },
  adPlaceholderText: { fontSize: 11, fontWeight: '700', color: colors.goldDeep },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: colors.lineSoft,
  },
  breakdownLabel: { color: colors.inkSoft, fontWeight: '600', fontSize: 13 },
  breakdownValue: { fontWeight: '800', fontSize: 13 },
  blurred: { opacity: 0.35 },
  lockCta: {
    marginTop: spacing.md,
    backgroundColor: '#EEF3FE',
    borderWidth: 1,
    borderColor: '#DCE6FA',
    borderRadius: 12,
    padding: 13,
    alignItems: 'center',
  },
  lockCtaText: { fontSize: 12.5, fontWeight: '800', color: colors.brandDeep },
  exportRow: { alignItems: 'center', marginTop: spacing.md, marginBottom: spacing.lg },
  exportPressable: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  exportText: { fontSize: 12, color: colors.inkSoft, fontWeight: '600' },
  empty: { textAlign: 'center', marginTop: 100, color: colors.inkSoft },
});
