import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet, Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import { colors, radius, spacing } from '../theme';

// react-native-web renders plain DOM elements straight through; cast to `any`
// so we can use a native <input type="date"> without fighting RN's JSX types.
const WebInput: any = 'input';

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

  if (Platform.OS === 'web') {
    // The native date picker library is a no-op on web (see its own console
    // warning), so the web build needs a real fallback rather than a dead button.
    return (
      <View style={{ marginBottom: spacing.lg }}>
        <Text style={styles.label}>{label}</Text>
        <View style={styles.input}>
          <WebInput
            type="date"
            value={format(value, 'yyyy-MM-dd')}
            min={minimumDate ? format(minimumDate, 'yyyy-MM-dd') : undefined}
            aria-label={label}
            onChange={(e: { target: { value: string } }) => {
              if (!e.target.value) return;
              const [y, m, d] = e.target.value.split('-').map(Number);
              onChange(new Date(y, m - 1, d));
            }}
            style={{
              border: 'none',
              background: 'transparent',
              font: 'inherit',
              fontWeight: 600,
              fontSize: 14.5,
              color: colors.ink,
              width: '100%',
              outline: 'none',
            }}
          />
        </View>
      </View>
    );
  }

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
