import { Alert, Platform } from 'react-native';

type AlertButton = {
  text: string;
  onPress?: () => void;
  style?: 'default' | 'cancel' | 'destructive';
};

/**
 * `Alert.alert` is a total no-op on web — react-native-web ships an empty
 * stub (see node_modules/react-native-web/src/exports/Alert). Every screen
 * in this app uses Alert.alert for confirmations (delete, upgrade, the
 * rewarded-ad "unlock" flow), so on the web build those buttons would
 * silently do nothing. This wrapper falls back to window.confirm/alert on
 * web so the same call sites work everywhere.
 */
export function showAlert(title: string, message?: string, buttons?: AlertButton[]): void {
  if (Platform.OS !== 'web') {
    Alert.alert(title, message, buttons);
    return;
  }

  const text = message ? `${title}\n\n${message}` : title;

  if (!buttons || buttons.length <= 1) {
    // eslint-disable-next-line no-alert
    window.alert(text);
    buttons?.[0]?.onPress?.();
    return;
  }

  // window.confirm only has OK/Cancel. Every multi-button alert in this app
  // follows the same convention (dismiss/secondary first, primary action
  // last) whether or not the dismiss button is explicitly style: 'cancel',
  // so map accordingly rather than only trusting the style field — a button
  // list with no 'cancel'-styled entry would otherwise fall through to
  // picking the wrong (first) button as primary.
  const primaryButton = buttons[buttons.length - 1];
  const cancelButton = buttons.find((b) => b.style === 'cancel') ?? (buttons.length > 1 ? buttons[0] : undefined);

  // eslint-disable-next-line no-alert
  const confirmed = window.confirm(text);
  if (confirmed) {
    primaryButton?.onPress?.();
  } else {
    cancelButton?.onPress?.();
  }
}
