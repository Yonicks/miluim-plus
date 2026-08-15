import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, Pressable, Switch, Linking, Share, Alert } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { colors, spacing, typography } from '../../src/theme';
import { getIsPremium, getLanguage, getRemindersEnabled, setRemindersEnabled } from '../../src/lib/storage';
import { purchaseRemoveAds } from '../../src/lib/purchases';

const PRIVACY_POLICY_URL = 'https://example.com/miluim-plus/privacy'; // TODO: replace with the real hosted page before submission
const CONTACT_EMAIL = 'feedback@example.com'; // TODO: replace with a real support inbox
const BTL_SOURCE_URL =
  'https://www.btl.gov.il/benefits/Reserve_Service/Pages/%D7%A9%D7%99%D7%A2%D7%95%D7%A8%D7%99%20%D7%94%D7%A7%D7%A6%D7%91%D7%94.aspx';

export default function Settings() {
  const [isPremium, setIsPremium] = useState(false);
  const [language, setLanguageState] = useState<'he' | 'en'>('he');
  const [remindersOn, setRemindersOn] = useState(true);

  useFocusEffect(
    useCallback(() => {
      getIsPremium().then(setIsPremium);
      getLanguage().then(setLanguageState);
      getRemindersEnabled().then(setRemindersOn);
    }, [])
  );

  async function handleToggleReminders(value: boolean) {
    setRemindersOn(value);
    await setRemindersEnabled(value);
  }

  async function handleUpgrade() {
    const ok = await purchaseRemoveAds();
    if (ok) {
      setIsPremium(true);
      Alert.alert('תודה!', 'הגרסה המלאה הופעלה — פרסומות הוסרו וההיסטוריה פתוחה.');
    }
  }

  async function handleShare() {
    await Share.share({
      message: 'מצאתי אפליקציה שמחשבת תוך דקה כמה מגיע לך על מילואים — בלי הרשמה: Miluim+',
    });
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>הגדרות</Text>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        {!isPremium && (
          <View style={styles.upgradeCard}>
            <View>
              <Text style={styles.upgradeTitle}>גרסה חינמית</Text>
              <Text style={styles.upgradeSub}>הסירו פרסומות ופתחו היסטוריה מלאה</Text>
            </View>
            <Pressable onPress={handleUpgrade} style={styles.upgradeBtn} accessibilityRole="button">
              <Text style={styles.upgradeBtnText}>שדרוג</Text>
            </Pressable>
          </View>
        )}

        <Text style={styles.sectionTitle}>כללי</Text>
        <SettingsRow label="שפה" value={language === 'he' ? 'עברית' : 'English'} />
        <SettingsRow
          label="תזכורות"
          right={<Switch value={remindersOn} onValueChange={handleToggleReminders} accessibilityLabel="תזכורות" />}
        />
        <SettingsRow label="שיתוף האפליקציה" onPress={handleShare} />

        <Text style={styles.sectionTitle}>מידע ומקורות</Text>
        <SettingsRow label="מקורות הנתונים (ביטוח לאומי)" onPress={() => Linking.openURL(BTL_SOURCE_URL)} />
        <SettingsRow label="מדיניות פרטיות" onPress={() => Linking.openURL(PRIVACY_POLICY_URL)} />
        <SettingsRow label="צור קשר / משוב" onPress={() => Linking.openURL(`mailto:${CONTACT_EMAIL}`)} last />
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
      disabled={!onPress}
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
