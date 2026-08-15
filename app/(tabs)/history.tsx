import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, Alert } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { Button } from '../../src/components/Button';
import { StintRow } from '../../src/components/StintRow';
import { colors, spacing, typography } from '../../src/theme';
import { getStints, getIsPremium, deleteStint, Stint } from '../../src/lib/storage';

export default function History() {
  const router = useRouter();
  const [stints, setStints] = useState<Stint[]>([]);
  const [isPremium, setIsPremium] = useState(false);

  const reload = useCallback(() => {
    let cancelled = false;
    Promise.all([getStints(), getIsPremium()]).then(([s, p]) => {
      if (!cancelled) {
        setStints(s);
        setIsPremium(p);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useFocusEffect(reload);

  function handleDelete(stint: Stint) {
    Alert.alert('מחיקת תקופה', 'האם למחוק את התקופה השמורה? לא ניתן לשחזר פעולה זו.', [
      { text: 'ביטול', style: 'cancel' },
      {
        text: 'מחיקה',
        style: 'destructive',
        onPress: async () => {
          await deleteStint(stint.id);
          reload();
        },
      },
    ]);
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>ההיסטוריה שלי</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {stints.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>🗂️</Text>
            <Text style={styles.emptyText}>התקופות השמורות שלכם יופיעו כאן.</Text>
            <Button title="חישוב ראשון" variant="secondary" onPress={() => router.push('/new-calculation')} />
          </View>
        ) : (
          <>
            {stints.map((s) => (
              <StintRow
                key={s.id}
                stint={s}
                onPress={() => router.push(`/results/${s.id}`)}
                onDelete={() => handleDelete(s)}
              />
            ))}
            {!isPremium && (
              <View style={styles.upsell}>
                <Text style={styles.upsellIcon}>🔒</Text>
                <Text style={styles.upsellTitle}>שמרו את כל התקופות שלכם</Text>
                <Text style={styles.upsellBody}>
                  בגרסה החינמית נשמרת תקופה אחת בלבד. שדרגו כדי לשמור היסטוריה ללא הגבלה + ייצוא PDF.
                </Text>
                <Button title="שדרוג ב-₪14.90 · רכישה חד-פעמית" variant="gold" onPress={() => router.push('/(tabs)/settings')} />
              </View>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.paper },
  header: { paddingHorizontal: spacing.xl, paddingTop: spacing.sm, paddingBottom: spacing.md },
  title: { ...typography.h2 },
  content: { paddingHorizontal: spacing.xl, paddingBottom: 40 },
  empty: { alignItems: 'center', paddingTop: 60, gap: spacing.lg },
  emptyIcon: { fontSize: 40, marginBottom: spacing.sm },
  emptyText: { ...typography.bodySoft, textAlign: 'center', marginBottom: spacing.sm },
  upsell: {
    alignItems: 'center',
    backgroundColor: '#FBF6EA',
    borderWidth: 1,
    borderColor: '#EFDDA9',
    borderRadius: 22,
    padding: spacing.xl,
    marginTop: spacing.sm,
    gap: spacing.sm,
  },
  upsellIcon: { fontSize: 22 },
  upsellTitle: { fontWeight: '800', fontSize: 14 },
  upsellBody: { ...typography.bodySoft, textAlign: 'center', marginBottom: spacing.sm, lineHeight: 18 },
});
