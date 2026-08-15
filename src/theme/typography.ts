import { TextStyle } from 'react-native';
import { colors } from './colors';

export const typography: Record<string, TextStyle> = {
  h1: { fontSize: 28, fontWeight: '800', color: colors.ink900, letterSpacing: -0.3 },
  h2: { fontSize: 20, fontWeight: '800', color: colors.ink900, letterSpacing: -0.2 },
  body: { fontSize: 14.5, fontWeight: '500', color: colors.ink },
  bodySoft: { fontSize: 13, fontWeight: '500', color: colors.inkSoft },
  label: { fontSize: 12, fontWeight: '700', color: colors.inkSoft, letterSpacing: 0.2 },
  headlineAmount: { fontSize: 44, fontWeight: '800', color: colors.ink900, letterSpacing: -0.5 },
  caption: { fontSize: 11.5, fontWeight: '600', color: colors.inkFaint },
};
