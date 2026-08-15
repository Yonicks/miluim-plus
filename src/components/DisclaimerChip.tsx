import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, radius, spacing } from '../theme';

export function DisclaimerChip({ text, center }: { text: string; center?: boolean }) {
  return (
    <View style={[styles.chip, center && { justifyContent: 'center' }]}>
      <Text style={styles.icon}>ℹ️</Text>
      <Text style={[styles.text, center && { textAlign: 'center' }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    gap: spacing.sm,
    backgroundColor: '#F4F7FC',
    borderWidth: 1,
    borderColor: '#E1E8F3',
    borderRadius: radius.sm,
    padding: spacing.md,
    marginTop: spacing.md,
    alignItems: 'flex-start',
  },
  icon: { fontSize: 13 },
  text: { flex: 1, fontSize: 11.5, color: colors.inkSoft, lineHeight: 17, fontWeight: '500' },
});
