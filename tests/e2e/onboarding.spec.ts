import { test, expect } from '@playwright/test';
import { completeOnboarding } from './helpers';

test.describe('onboarding', () => {
  test('shows the disclaimer and language options before continuing', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('Miluim+')).toBeVisible();
    await expect(page.getByText('עברית')).toBeVisible();
    await expect(page.getByText('English')).toBeVisible();
    await expect(page.getByText(/כלי הערכה עצמאי/)).toBeVisible();
  });

  test('completing onboarding lands on Home and does not bounce back to onboarding', async ({ page }) => {
    // Regression test: the root layout used to cache the onboarded flag in
    // state at boot and never refresh it, so finishing onboarding navigated
    // to (tabs) only to be immediately redirected straight back here by a
    // stale watcher effect. See app/_layout.tsx.
    await completeOnboarding(page);

    // Reloading (simulating a relaunch) must not re-trigger onboarding.
    await page.reload();
    await page.waitForTimeout(500);
    await expect(page).not.toHaveURL(/onboarding/);
    await expect(page.getByText('שלום 👋')).toBeVisible();
  });

  test('picking English before continuing shows the app in English immediately', async ({ page }) => {
    await completeOnboarding(page, 'en');
    await expect(page.getByText('New calculation')).toBeVisible();
  });

  test('visiting a deep link before onboarding redirects to onboarding first', async ({ page }) => {
    await page.goto('/(tabs)/history');
    await expect(page).toHaveURL(/onboarding/);
  });
});
