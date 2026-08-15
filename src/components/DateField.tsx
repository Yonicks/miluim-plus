import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet, Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import { colors, radius, spacing } from '../theme';

export function DateField({
  label,
  value,
  onChange,
  minimumDate,
}: {
  label: string;
  value: Date;
  onChange: (d: Date) => void;
  minimumDate?: Date;
}) {
  const [open, setOpen] = useState(false);

  return (
    <View style={{ marginBottom: spacing.lg }}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${format(value, 'dd.MM.yyyy')}`}
        style={styles.input}
      >
        <Text style={styles.value}>{format(value, 'dd.MM.yyyy')}</Text>
        <Text style={styles.icon}>📅</Text>
      </Pressable>
      {open && (
        <DateTimePicker
          value={value}
          mode="date"
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          minimumDate={minimumDate}
          onChange={(_event, selected) => {
            setOpen(Platform.OS === 'ios'); // iOS inline stays open until dismissed by user gesture elsewhere
            if (selected) onChange(selected);
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 12, fontWeight: '700', color: colors.inkSoft, marginBottom: spacing.sm },
  input: {
    backgroundColor: '#FAFBFC',
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: radius.sm,
    paddingHorizontal: 14,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  value: { fontSize: 14.5, fontWeight: '600', color: colors.ink },
  icon: { fontSize: 14 },
});
