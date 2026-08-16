import React from 'react';
import { Pressable, Text, StyleSheet, ViewStyle, ActivityIndicator } from 'react-native';
import { colors, radius, spacing } from '../theme';

type Variant = 'primary' | 'gold' | 'secondary' | 'ghost';

type Props = {
  title: string;
  onPress?: () => void;
  variant?: Variant;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  accessibilityHint?: string;
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled,
  loading,
  style,
  accessibilityHint,
}: Props) {
  const isFilled = variant === 'primary' || variant === 'gold';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!disabled || !!loading }}
      disabled={disabled || loading}
      hitSlop={8}
      onPress={disabled || loading ? undefined : onPress}
      style={({ pressed }) => [
        styles.base,
        variantStyles[variant],
        disabled && styles.disabled,
        pressed && !disabled && { opacity: 0.85 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={isFilled ? '#fff' : colors.brand} />
      ) : (
        <Text
          style={[
            styles.text,
            isFilled ? styles.textOnFill : styles.textOutline,
            disabled && styles.textDisabled,
          ]}
        >
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 50,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  disabled: { backgroundColor: '#C7CDD3', borderColor: '#C7CDD3' },
  text: { fontSize: 15, fontWeight: '800', letterSpacing: -0.2 },
  textOnFill: { color: '#fff' },
  textOutline: { color: colors.brandDeep },
  textDisabled: { color: '#8E969E' },
});

const variantStyles: Record<Variant, ViewStyle> = {
  primary: { backgroundColor: colors.brandDeep },
  gold: { backgroundColor: colors.goldDeep },
  secondary: { backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#D7DEE9' },
  ghost: { backgroundColor: 'transparent', minHeight: 36 },
};
