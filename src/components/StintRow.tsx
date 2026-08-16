import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { format, parseISO } from 'date-fns';
import { colors, radius, spacing } from '../theme';
import { Stint } from '../lib/storage';
import { useI18n } from '../lib/i18n';

export function StintRow({
  stint,
  onPress,
  onDelete,
}: {
  stint: Stint;
  onPress: () => void;
  onDelete?: () => void;
}) {
  const { t, language } = useI18n();
  const numberLocale = language === 'he' ? 'he-IL' : 'en-US';
  const dateRange = `${format(parseISO(stint.startDateISO), 'd.M')}–${format(
    parseISO(stint.endDateISO),
    'd.M'
  )} · ${t('common.daysCount', { count: stint.serviceDays })}`;

  // The delete button must not be a descendant of the row's own Pressable:
  // both render as <button> on web, and a <button> nested inside another
  // <button> is invalid HTML — browsers reparent it unpredictably, and
  // React logs a hydration-nesting error. Keep them as siblings instead.
  return (
    <View style={styles.row}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={t('stintRow.a11y', { dateRange, amount: Math.round(stint.totalNIS) })}
        style={styles.content}
      >
        <View style={styles.left}>
          <View style={styles.iconWrap}>
            <Text>✔️</Text>
          </View>
          <View>
            <Text style={styles.name}>{t('stintRow.name')}</Text>
            <Text style={styles.dates}>{dateRange}</Text>
          </View>
        </View>
        <Text style={styles.amount}>₪{Math.round(stint.totalNIS).toLocaleString(numberLocale)}</Text>
      </Pressable>
      {onDelete && (
        <Pressable
          onPress={onDelete}
          accessibilityRole="button"
          accessibilityLabel={t('history.deleteA11y')}
          hitSlop={10}
          style={styles.deleteBtn}
        >
          <Text style={styles.deleteIcon}>🗑</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    marginBottom: spacing.md,
  },
  content: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
  },
  left: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  iconWrap: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: '#EAF0FD',
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { fontWeight: '700', fontSize: 13.5, color: colors.ink },
  dates: { fontSize: 11.5, color: colors.inkSoft, marginTop: 2, fontWeight: '500' },
  amount: { fontWeight: '800', color: colors.ink900, fontSize: 16 },
  deleteBtn: { padding: 4, marginEnd: spacing.md },
  deleteIcon: { fontSize: 15, opacity: 0.6 },
});
