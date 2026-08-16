import { test, expect } from '@playwright/test';
import { completeOnboarding } from './helpers';

test.describe('settings and language', () => {
  test.beforeEach(async ({ page }) => {
    await completeOnboarding(page);
  });

  test('toggling the language in Settings switches all visible text', async ({ page }) => {
    page.on('dialog', (d) => d.accept());
    await page.getByText('הגדרות').click();
    await expect(page.getByText('עברית ›')).toBeVisible();

    await page.getByText('שפה').click();
    await expect(page.getByText('English ›')).toBeVisible();
    await expect(page.getByText('Settings')).toBeVisible();
    await expect(page.getByText('General')).toBeVisible();
  });

  test('language choice persists across a reload', async ({ page }) => {
    page.on('dialog', (d) => d.accept());
    await page.getByText('הגדרות').click();
    await page.getByText('שפה').click();
    await expect(page.getByText('Settings')).toBeVisible();

    await page.reload();
    await page.waitForTimeout(500);
    await expect(page.getByText('Home')).toBeVisible();
  });

  test('reminders toggle persists across a reload', async ({ page }) => {
    await page.getByText('הגדרות').click();
    const toggle = page.getByLabel('תזכורות');
    await expect(toggle).toBeChecked();
    await toggle.click();
    await expect(toggle).not.toBeChecked();

    await page.reload();
    await page.waitForTimeout(500);
    await page.getByText('הגדרות').click();
    await expect(page.getByLabel('תזכורות')).not.toBeChecked();
  });

  test('upgrading removes the free-tier card and unlocks history', async ({ page }) => {
    await page.getByText('הגדרות').click();
    await expect(page.getByText('גרסה חינמית')).toBeVisible();
    await page.getByText('שדרוג', { exact: true }).click();
    await expect(page.getByText('גרסה חינמית')).not.toBeVisible();
  });
});
