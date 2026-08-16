import { Page, expect } from '@playwright/test';

const TAB_PATH = {
  home: '/(tabs)',
  history: '/(tabs)/history',
  settings: '/(tabs)/settings',
} as const;

/**
 * Navigates directly by URL rather than clicking the tab bar. Two reasons:
 * tab labels ("היסטוריה"/"History", "הגדרות"/"Settings") also appear as
 * substrings of on-screen content (e.g. Home's "ההיסטוריה שלי" section, the
 * Settings screen's own title), so a text locator is ambiguous; and Results
 * / Checklist are stacked screens presented on top of the tabs navigator —
 * the tab bar isn't mounted at all while one of those is showing, so
 * there's nothing to click from there in the first place.
 */
export async function goToTab(page: Page, tab: 'home' | 'history' | 'settings') {
  await page.goto(TAB_PATH[tab]);
}

/** Completes onboarding (language defaults to Hebrew, the app's default) and lands on Home. */
export async function completeOnboarding(page: Page, lang: 'he' | 'en' = 'he') {
  await page.goto('/');
  if (lang === 'en') {
    await page.getByText('English', { exact: true }).click();
  }
  await page.getByText(lang === 'he' ? 'המשך' : 'Continue').click();
  // Regression guard for the onboarding redirect-loop bug: confirm we actually
  // land on (and stay on) the tabs root, not bounced back to /onboarding.
  await expect(page).toHaveURL(/\/(\(tabs\))?$|\/$/);
  await expect(page.getByText(lang === 'he' ? 'שלום 👋' : 'Hello 👋')).toBeVisible();
}

type NewCalcOptions = {
  endDateOffsetDays?: number;
  income?: string;
  status?: 'employed' | 'self_employed' | 'student' | 'other';
  lang?: 'he' | 'en';
};

const STATUS_LABEL: Record<'he' | 'en', Record<NonNullable<NewCalcOptions['status']>, string>> = {
  he: { employed: 'שכיר', self_employed: 'עצמאי', student: 'סטודנט', other: 'אחר' },
  en: { employed: 'Employee', self_employed: 'Self-employed', student: 'Student', other: 'Other' },
};

/** Fills out and submits the New Calculation form; assumes the caller already navigated there. */
export async function fillAndSubmitCalculation(page: Page, options: NewCalcOptions = {}) {
  const { endDateOffsetDays = 6, income = '12000', status = 'employed', lang = 'he' } = options;

  if (status !== 'employed') {
    await page.getByText(STATUS_LABEL[lang][status], { exact: true }).click();
  }

  const dateInputs = page.locator('input[type=date]');
  const end = new Date();
  end.setDate(end.getDate() + endDateOffsetDays);
  await dateInputs.nth(1).fill(end.toISOString().slice(0, 10));

  if (status === 'employed' || status === 'self_employed') {
    const placeholder = lang === 'he' ? '₪ 0' : '₪ 0';
    await page.getByPlaceholder(placeholder).fill(income);
  }

  await page.getByText(lang === 'he' ? 'חשבו עכשיו' : 'Calculate now').click();
  await page.waitForURL(/\/results\//);
}
