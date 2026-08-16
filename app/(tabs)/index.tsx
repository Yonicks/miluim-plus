import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Button } from '../../src/components/Button';
import { StintRow } from '../../src/components/StintRow';
import { colors, spacing, typography } from '../../src/theme';
import { getStints, Stint } from '../../src/lib/storage';
import { useI18n } from '../../src/lib/i18n';

export default function Home() {
  const router = useRouter();
  const { t } = useI18n();
  const [stints, setStints] = useState<Stint[]>([]);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;
      getStints().then((s) => {
        if (!cancelled) setStints(s);
      });
      return () => {
        cancelled = true;
      };
    }, [])
  );

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.greeting}>{t('home.greeting')}</Text>
        <Text style={styles.sub}>{t('home.subtitle')}</Text>

        <View style={styles.hero}>
          <Text style={styles.heroTitle}>{t('home.heroTitle')}</Text>
          <Text style={styles.heroSub}>{t('home.heroSub')}</Text>
          <Button
            title={t('home.startCalculation')}
            variant="secondary"
            onPress={() => router.push('/new-calculation')}
            style={{ backgroundColor: '#fff' }}
          />
        </View>

        {stints.length > 0 && (
          <>
            <View style={styles.rowHeader}>
              <Text style={styles.sectionTitle}>{t('home.historyTitle')}</Text>
              <Text style={styles.link} onPress={() => router.push('/(tabs)/history')}>
                {t('home.showAll')}
              </Text>
            </View>
            {stints.slice(0, 3).map((s) => (
              <StintRow key={s.id} stint={s} onPress={() => router.push(`/results/${s.id}`)} />
            ))}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.paper },
  content: { padding: spacing.xl, paddingBottom: 40 },
  greeting: { ...typography.h2, marginBottom: 2 },
  sub: { ...typography.bodySoft, marginBottom: spacing.xl },
  hero: {
    backgroundColor: colors.brandDeep,
    borderRadius: 22,
    padding: spacing.xl,
    marginBottom: spacing.xl,
  },
  heroTitle: { color: '#fff', fontWeight: '800', fontSize: 17, marginBottom: 4 },
  heroSub: { color: '#B9CBEC', fontSize: 12.5, fontWeight: '600', marginBottom: spacing.lg },
  rowHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  sectionTitle: { fontSize: 12.5, fontWeight: '800', color: colors.inkSoft },
  link: { fontSize: 12, fontWeight: '700', color: colors.brand2 },
});
