import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, radius } from '../theme';

export function Badge({ label, tone = 'premium' }: { label: string; tone?: 'premium' | 'free' }) {
  const isPremium = tone === 'premium';
  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: isPremium ? colors.goldSoft : colors.greenSoft },
      ]}
    >
      <Text style={{ color: isPremium ? colors.goldDeep : colors.green, fontSize: 10.5, fontWeight: '800' }}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.xl },
});
