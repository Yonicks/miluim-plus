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

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={t('stintRow.a11y', { dateRange, amount: Math.round(stint.totalNIS) })}
      style={styles.row}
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
      <View style={styles.right}>
        <Text style={styles.amount}>₪{Math.round(stint.totalNIS).toLocaleString(numberLocale)}</Text>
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
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    padding: spacing.lg,
    marginBottom: spacing.md,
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
  right: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  amount: { fontWeight: '800', color: colors.ink900, fontSize: 16 },
  deleteBtn: { padding: 4 },
  deleteIcon: { fontSize: 15, opacity: 0.6 },
});
