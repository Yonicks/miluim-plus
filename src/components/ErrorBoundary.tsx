import React from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import { Button } from './Button';
import { colors, spacing, typography } from '../theme';
import { useI18n } from '../lib/i18n';

type Props = { children: React.ReactNode };
type State = { error: Error | null };

function ErrorFallback({ onRetry }: { onRetry: () => void }) {
  const { t } = useI18n();
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.content}>
        <Text style={styles.icon}>⚠️</Text>
        <Text style={styles.title}>{t('errorBoundary.title')}</Text>
        <Text style={styles.body}>{t('errorBoundary.body')}</Text>
        <Button title={t('errorBoundary.retry')} onPress={onRetry} />
      </View>
    </SafeAreaView>
  );
}

/**
 * Last-resort net under the whole app. All async I/O (storage, notifications,
 * export) already degrades gracefully with try/catch — this only exists to
 * stop an unexpected render-time error from turning into a blank/frozen
 * screen with no way back. Must be rendered inside LanguageProvider.
 */
export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.warn('[ErrorBoundary] caught render error', error, info.componentStack);
  }

  reset = () => this.setState({ error: null });

  render() {
    if (this.state.error) {
      return <ErrorFallback onRetry={this.reset} />;
    }
    return this.props.children;
  }
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.paper },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, gap: spacing.md },
  icon: { fontSize: 40, marginBottom: spacing.sm },
  title: { ...typography.h2 },
  body: { ...typography.bodySoft, textAlign: 'center', marginBottom: spacing.lg },
});
