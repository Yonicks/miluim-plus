import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, Pressable, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button } from '../../src/components/Button';
import { Card } from '../../src/components/Card';
import { DisclaimerChip } from '../../src/components/DisclaimerChip';
import { Badge } from '../../src/components/Badge';
import { colors, spacing, typography } from '../../src/theme';
import { getStint, saveStint, getIsPremium, Stint } from '../../src/lib/storage';
import { getDraftStint } from '../../src/lib/draftStore';
import { shareStintSummary } from '../../src/lib/export';

export default function Results() {
  const { stintId } = useLocalSearchParams<{ stintId: string }>();
  const router = useRouter();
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
        <Text style={styles.empty}>לא נמצא חישוב. חזרו למסך הבית ונסו שוב.</Text>
      </SafeAreaView>
    );
  }

  async function handleSave() {
    if (!stint) return;
    const result = await saveStint(stint);
    if (result.ok) {
      setSaved(true);
      Alert.alert('נשמר', 'התקופה נשמרה בהיסטוריה שלך.');
    } else if (result.reason === 'free_tier_limit') {
      Alert.alert(
        'שדרוג נדרש',
        'בגרסה החינמית נשמרת תקופה אחת בלבד. שדרגו כדי לשמור היסטוריה ללא הגבלה.',
        [{ text: 'אולי אחר כך', style: 'cancel' }, { text: 'שדרוג', onPress: () => router.push('/(tabs)/settings') }]
      );
    }
  }

  function handleUnlockBreakdown() {
    // TODO(AdMob): replace with a real RewardedAd load/show flow (react-native-google-mobile-ads).
    // Rewarded ads can't be exercised in this sandbox — this simulates the "reward earned" callback
    // so the rest of the UI can be built and tested against it now.
    Alert.alert('פרסומת (הדמיה)', 'במקום זה תוצג כאן פרסומת מתוגמלת אמיתית.', [
      { text: 'סגור' },
      { text: 'סימולציה: צפייה הושלמה', onPress: () => setBreakdownUnlocked(true) },
    ]);
  }

  async function handleExport() {
    if (!stint) return;
    if (!isPremium) {
      Alert.alert('Premium', 'ייצוא PDF זמין בגרסת הפרימיום.', [
        { text: 'אולי אחר כך', style: 'cancel' },
        { text: 'שדרוג', onPress: () => router.push('/(tabs)/settings') },
      ]);
      return;
    }
    await shareStintSummary(stint);
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="חזרה" hitSlop={12}>
          <Text style={styles.back}>›</Text>
        </Pressable>
        <Text style={styles.title}>התוצאה שלכם</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.headline}>
          <Text style={styles.amount}>₪{Math.round(stint.totalNIS).toLocaleString('he-IL')}</Text>
          <Text style={styles.amountLabel}>הערכת תגמול משוער ל-{stint.serviceDays} ימי שירות</Text>
        </View>

        <DisclaimerChip center text="כפוף לאישור המוסד לביטוח לאומי — הערכה בלבד" />

        {/* TODO(AdMob): BannerAd unit goes here — results screen only, per the product spec. */}
        <View style={styles.adPlaceholder}>
          <Text style={styles.adPlaceholderText}>🅐 AdMob banner slot — results screen only</Text>
        </View>

        <Card>
          {stint.breakdown.map((line, i) => (
            <View key={i} style={[styles.breakdownRow, i === stint.breakdown.length - 1 && { borderBottomWidth: 0 }]}>
              <Text style={styles.breakdownLabel}>{line.label}</Text>
              <Text style={[styles.breakdownValue, !breakdownUnlocked && styles.blurred]}>
                {line.amount.toLocaleString('he-IL')}
              </Text>
            </View>
          ))}
          {!breakdownUnlocked && (
            <Pressable onPress={handleUnlockBreakdown} style={styles.lockCta} accessibilityRole="button">
              <Text style={styles.lockCtaText}>🔒 צפייה בפירוט המלא (פרסומת קצרה)</Text>
            </Pressable>
          )}
        </Card>

        <Button title={saved ? '✔ נשמר' : '💾 שמירת התקופה'} variant="secondary" onPress={handleSave} disabled={saved} />

        <View style={styles.exportRow}>
          <Pressable onPress={handleExport} style={styles.exportPressable} accessibilityRole="button">
            <Badge label="✦ Premium" tone="premium" />
            <Text style={styles.exportText}>שיתוף / ייצוא PDF</Text>
          </Pressable>
        </View>

        {saved && (
          <Button
            title="📋 רשימת המשימות לתקופה זו"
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
