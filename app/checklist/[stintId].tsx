import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, Pressable } from 'react-native';
import { useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';
import { colors, spacing, typography } from '../../src/theme';
import { getStint, getRemindersEnabled, updateChecklistItem, Stint } from '../../src/lib/storage';
import { scheduleChecklistReminder } from '../../src/lib/notifications';
import { showAlert } from '../../src/lib/alert';
import { useI18n } from '../../src/lib/i18n';

export default function Checklist() {
  const { stintId } = useLocalSearchParams<{ stintId: string }>();
  const router = useRouter();
  const { t } = useI18n();
  const [stint, setStint] = useState<Stint | null>(null);
  const [remindersEnabled, setRemindersEnabled] = useState(true);

  const load = useCallback(async () => {
    if (!stintId) return;
    setStint((await getStint(stintId)) ?? null);
    setRemindersEnabled(await getRemindersEnabled());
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
    if (!stintId) return;
    // Local notification only — no push server, requested contextually per-item.
    const scheduled = await scheduleChecklistReminder(label);
    if (scheduled) {
      await updateChecklistItem(stintId, itemId, { reminderSet: true });
      showAlert(t('checklist.reminderScheduledTitle'), t('checklist.reminderScheduledBody'));
    } else {
      showAlert(t('checklist.reminderFailedTitle'), t('checklist.reminderFailedBody'));
    }
    load();
  }

  if (!stint) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={styles.empty}>{t('checklist.notFound')}</Text>
      </SafeAreaView>
    );
  }

  const doneCount = stint.checklist.filter((item) => item.done).length;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel={t('common.back')} hitSlop={12}>
          <Text style={styles.back}>›</Text>
        </Pressable>
        <View>
          <Text style={styles.title}>{t('checklist.title')}</Text>
          <Text style={styles.sub}>
            {t('checklist.subtitle', { days: stint.serviceDays, done: doneCount, total: stint.checklist.length })}
          </Text>
        </View>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {!remindersEnabled && (
          <Pressable onPress={() => router.push('/(tabs)/settings')} style={styles.remindersOffBanner}>
            <Text style={styles.remindersOffText}>{t('checklist.remindersOff')}</Text>
          </Pressable>
        )}
        {stint.checklist.map((item) => {
          const itemLabel = t(`checklist.item.${item.id}`);
          return (
            <View key={item.id} style={styles.item}>
              <Pressable
                onPress={() => toggleDone(item.id, item.done)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: item.done }}
                accessibilityLabel={itemLabel}
                style={[styles.box, item.done && styles.boxDone]}
                hitSlop={8}
              >
                {item.done && <Text style={styles.check}>✓</Text>}
              </Pressable>
              <View style={{ flex: 1 }}>
                <Text style={[styles.itemTitle, item.done && styles.itemTitleDone]}>{itemLabel}</Text>
                {!item.done && remindersEnabled && (
                  <Pressable
                    onPress={() => !item.reminderSet && handleRemindMe(item.id, itemLabel)}
                    disabled={item.reminderSet}
                    hitSlop={6}
                  >
                    <Text style={[styles.remind, item.reminderSet && styles.remindSet]}>
                      {item.reminderSet ? t('checklist.reminderSet') : t('checklist.remindMe')}
                    </Text>
                  </Pressable>
                )}
              </View>
            </View>
          );
        })}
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
  remindSet: { color: colors.green },
  remindersOffBanner: {
    backgroundColor: '#F4F7FC',
    borderWidth: 1,
    borderColor: '#E1E8F3',
    borderRadius: 12,
    padding: spacing.md,
    marginBottom: spacing.md,
    alignItems: 'center',
  },
  remindersOffText: { fontSize: 11.5, fontWeight: '700', color: colors.inkSoft },
  empty: { textAlign: 'center', marginTop: 100, color: colors.inkSoft },
});
