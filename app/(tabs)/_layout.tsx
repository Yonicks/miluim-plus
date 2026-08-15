import React from 'react';
import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { colors } from '../../src/theme';

function TabIcon({ symbol, focused }: { symbol: string; focused: boolean }) {
  return (
    <Text style={{ fontSize: 18, opacity: focused ? 1 : 0.5 }}>{symbol}</Text>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.brandDeep,
        tabBarInactiveTintColor: colors.inkFaint,
        tabBarLabelStyle: { fontSize: 10.5, fontWeight: '700' },
        tabBarStyle: { height: 78, paddingBottom: 16, paddingTop: 8 },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: 'בית', tabBarIcon: ({ focused }) => <TabIcon symbol="🏠" focused={focused} /> }}
      />
      <Tabs.Screen
        name="history"
        options={{ title: 'היסטוריה', tabBarIcon: ({ focused }) => <TabIcon symbol="🕒" focused={focused} /> }}
      />
      <Tabs.Screen
        name="settings"
        options={{ title: 'הגדרות', tabBarIcon: ({ focused }) => <TabIcon symbol="⚙️" focused={focused} /> }}
      />
    </Tabs>
  );
}
