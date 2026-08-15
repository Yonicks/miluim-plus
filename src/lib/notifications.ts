import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

/**
 * Local-only reminders — no push server, no backend. Permission is requested
 * contextually here (first time the user taps "remind me"), never upfront
 * at app launch.
 */
export async function scheduleChecklistReminder(label: string): Promise<boolean> {
  try {
    const { status: existing } = await Notifications.getPermissionsAsync();
    let granted = existing === 'granted';
    if (!granted) {
      const { status } = await Notifications.requestPermissionsAsync();
      granted = status === 'granted';
    }
    if (!granted) return false;

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('reminders', {
        name: 'תזכורות מילואים',
        importance: Notifications.AndroidImportance.DEFAULT,
      });
    }

    // Default: remind in 3 days. A future iteration can let the user pick a date
    // once the exact בל/502 filing deadline is confirmed (see checklistTemplates.ts TODO).
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'תזכורת מ-Miluim+',
        body: label,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 60 * 60 * 24 * 3,
      },
    });
    return true;
  } catch (e) {
    console.warn('[notifications] failed to schedule reminder', e);
    return false;
  }
}
