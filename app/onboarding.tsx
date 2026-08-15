import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { Button } from '../src/components/Button';
import { DisclaimerChip } from '../src/components/DisclaimerChip';
import { SegmentedControl } from '../src/components/SegmentedControl';
import { colors, spacing, typography } from '../src/theme';
import { setHasOnboarded, setLanguage } from '../src/lib/storage';

export default function Onboarding() {
  const router = useRouter();
  const [lang, setLang] = useState<'he' | 'en'>('he');

  async function handleContinue() {
    await setLanguage(lang);
    await setHasOnboarded(true);
    router.replace('/(tabs)');
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.content}>
        <View style={styles.icon}>
          <Text style={styles.iconText}>מ+</Text>
        </View>
        <Text style={styles.title}>Miluim+</Text>
        <Text style={styles.pitch}>
          דעו תוך דקה כמה מגיע לכם על תקופת המילואים — בלי הרשמה, בלי חשבון.
        </Text>

        <SegmentedControl
          value={lang}
          onChange={setLang}
          options={[
            { value: 'he', label: 'עברית' },
            { value: 'en', label: 'English' },
          ]}
        />

        <DisclaimerChip
          center
          text='זהו כלי הערכה עצמאי ואינו קשור למוסד לביטוח לאומי או לצה"ל. יש לאמת נתונים סופיים מול הביטוח הלאומי.'
        />
      </View>
      <View style={styles.footer}>
        <Button title="המשך" onPress={handleContinue} />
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
