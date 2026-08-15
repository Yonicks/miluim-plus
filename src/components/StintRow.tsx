import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { format, parseISO } from 'date-fns';
import { colors, radius, spacing } from '../theme';
import { Stint } from '../lib/storage';

export function StintRow({ stint, onPress }: { stint: Stint; onPress: () => void }) {
  const dateRange = `${format(parseISO(stint.startDateISO), 'd.M')}–${format(
    parseISO(stint.endDateISO),
    'd.M'
  )} · ${stint.serviceDays} ימים`;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`תקופת מילואים, ${dateRange}, סכום ${Math.round(stint.totalNIS)} שקלים`}
      style={styles.row}
    >
      <View style={styles.left}>
        <View style={styles.iconWrap}>
          <Text>✔️</Text>
        </View>
        <View>
          <Text style={styles.name}>מילואים</Text>
          <Text style={styles.dates}>{dateRange}</Text>
        </View>
      </View>
      <Text style={styles.amount}>₪{Math.round(stint.totalNIS).toLocaleString('he-IL')}</Text>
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
  amount: { fontWeight: '800', color: colors.ink900, fontSize: 16 },
});
