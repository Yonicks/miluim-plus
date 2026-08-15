# Miluim+ — Build Prompt

This is the spec I'm coding against for this session. Kept as a file in the repo so it survives context resets and future nights.

## Product
Native-feeling Expo/React Native app that estimates Israeli reserve-duty (מילואים) compensation and tracks stints. Hebrew-first RTL, no accounts, fully local (no backend). Monetization: AdMob (banner on Results, rewarded to unlock breakdown, interstitial on History→New nav) + one-time RevenueCat IAP (remove ads, unlimited history, PDF export).

## Stack
Expo (managed) + TypeScript + Expo Router + AsyncStorage (data volume is tiny — a few dozen records, SQLite is overkill) + react-native-google-mobile-ads + react-native-purchases (RevenueCat) + expo-notifications + expo-sharing/expo-print + date-fns.

## Screens (see approved design mockups for exact visual spec)
1. Onboarding — language toggle, disclaimer, one CTA. First launch only.
2. Home — hero "New Calculation" CTA + history preview (hidden if empty).
3. New Calculation — single-scroll form: start/end date, employment status (segmented: employed/self-employed/student/other), avg monthly income, dependents stepper.
4. Results — headline amount (always free), disclaimer chip, banner ad, blurred breakdown behind rewarded-ad unlock, save + export actions.
5. History — list of saved stints, free tier capped at 1, upsell card beyond that, interstitial ad on nav out.
6. Checklist — per-stint static checklist (טופס 3010 employer cert → טופס בל/502 personal claim), tappable due-date reminders (local notifications, opt-in).
7. Settings — upgrade card, language, reminders toggle, share/rate, data sources, privacy policy, contact.

## Verified calculation logic (source: btl.gov.il, as of 2026-01-01 — see rates.json)
- Employed daily rate = (avg monthly income × 3) / 90
- Self-employed daily rate = same formula × 1.25
- Student/unemployed/other = fixed rates.fixedDailyRateNIS
- Clamp daily rate to [minDailyNIS, maxDailyNIS]
- Weekly supplement days = weeklySupplementDaysByRemainder[serviceDays % 7]
- Total = min(dailyRate × (serviceDays + supplementDays), maxMonthlyNIS)
- This is an ESTIMATE tool — always show the disclaimer chip, never claim precision beyond "estimate."

## Data model
```ts
type Stint = {
  id: string;
  startDate: string; endDate: string; serviceDays: number;
  employmentStatus: 'employed' | 'self_employed' | 'student' | 'other';
  avgMonthlyIncome: number | null;
  dependents: number;
  calculatedAmount: number;
  breakdown: { label: string; amount: number }[];
  createdAt: string;
  checklist: { id: string; label: string; dueDate?: string; done: boolean }[];
};
```

## Coding conventions
Functional components + hooks only, strict TS, business logic lives in `src/lib/` (pure, unit-testable, reusable in next week's app), no magic numbers — pull from `theme/` and `src/data/rates.json`. Every storage/notification call wrapped in try/catch with graceful degradation, never a hard crash.

## Milestones (build in this order, each should run)
1. Scaffold + theme + RTL + navigable stub screens (no logic)
2. `calculator.ts` + unit tests wired to real rates.json
3. Storage layer + New Calculation → Results → Save → History, real data end to end
4. Checklist + local notifications
5. AdMob + RevenueCat wiring (code-complete; live testing needs a real device + store accounts, which happens outside this sandbox)
6. Export/share + Settings + polish

## Explicit non-goals this session
No backend, no accounts, no remote config, no CI/CD setup — those are Nice Later per the product plan.
