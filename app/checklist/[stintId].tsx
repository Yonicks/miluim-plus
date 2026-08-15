import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, Pressable } from 'react-native';
import { useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';
import { colors, spacing, typography } from '../../src/theme';
import { getStint, updateChecklistItem, Stint } from '../../src/lib/storage';
import { scheduleChecklistReminder } from '../../src/lib/notifications';

export default function Checklist() {
  const { stintId } = useLocalSearchParams<{ stintId: string }>();
  const router = useRouter();
  const [stint, setStint] = useState<Stint | null>(null);

  const load = useCallback(async () => {
    if (!stintId) return;
    setStint((await getStint(stintId)) ?? null);
  }, [stintId]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  async function toggleDone(itemId: string, done: boolean) {
    if (!stintId) return;
    await updateChecklistItem(stintId, itemId, { done: !done });
    load();
  }

  async function handleRemindMe(itemId: string, label: string) {
    // Local notification only — no push server, requested contextually per-item.
    await scheduleChecklistReminder(label);
    load();
  }

  if (!stint) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={styles.empty}>לא נמצאה תקופה שמורה.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="חזרה" hitSlop={12}>
          <Text style={styles.back}>›</Text>
        </Pressable>
        <View>
          <Text style={styles.title}>רשימת משימות</Text>
          <Text style={styles.sub}>מילואים · {stint.serviceDays} ימים</Text>
        </View>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {stint.checklist.map((item) => (
          <View key={item.id} style={styles.item}>
            <Pressable
              onPress={() => toggleDone(item.id, item.done)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: item.done }}
              accessibilityLabel={item.label}
              style={[styles.box, item.done && styles.boxDone]}
              hitSlop={8}
            >
              {item.done && <Text style={styles.check}>✓</Text>}
            </Pressable>
            <View style={{ flex: 1 }}>
              <Text style={[styles.itemTitle, item.done && styles.itemTitleDone]}>{item.label}</Text>
              {!item.done && (
                <Pressable onPress={() => handleRemindMe(item.id, item.label)} hitSlop={6}>
                  <Text style={styles.remind}>⏰ הזכר לי</Text>
                </Pressable>
              )}
            </View>
          </View>
        ))}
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
  sub: { ...typography.bodySoft, marginTop: 2 },
  content: { paddingHorizontal: spacing.xl, paddingBottom: 40 },
  item: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 16,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  box: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: '#D7DEE9',
    marginTop: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxDone: { backgroundColor: colors.green, borderColor: colors.green },
  check: { color: '#fff', fontSize: 12, fontWeight: '800' },
  itemTitle: { fontSize: 13.5, fontWeight: '700', color: colors.ink },
  itemTitleDone: { color: colors.inkFaint, textDecorationLine: 'line-through' },
  remind: { fontSize: 11.5, color: colors.red, fontWeight: '700', marginTop: 4 },
  empty: { textAlign: 'center', marginTop: 100, color: colors.inkSoft },
});
