import { test, expect } from '@playwright/test';
import { completeOnboarding, fillAndSubmitCalculation } from './helpers';

async function saveOneCalculation(page: import('@playwright/test').Page) {
  await page.getByText('➕ התחל חישוב').click();
  await fillAndSubmitCalculation(page);
  await page.getByText('💾 שמירת התקופה').click();
  await expect(page.getByText('✔ נשמר')).toBeVisible();
}

test.describe('history', () => {
  test.beforeEach(async ({ page }) => {
    await completeOnboarding(page);
  });

  test('empty state prompts a first calculation', async ({ page }) => {
    await page.getByText('היסטוריה').click();
    await expect(page.getByText('התקופות השמורות שלכם יופיעו כאן.')).toBeVisible();
  });

  test('a saved stint appears in history with its amount', async ({ page }) => {
    await saveOneCalculation(page);
    await page.getByText('היסטוריה').click();
    await expect(page.getByText('₪2,800')).toBeVisible();
  });

  test('free tier blocks a second save with an upgrade prompt', async ({ page }) => {
    const dialogs: string[] = [];
    page.on('dialog', async (d) => {
      dialogs.push(d.message());
      await d.dismiss();
    });

    await saveOneCalculation(page);

    // Second calculation, attempt to save again
    await page.goto('/(tabs)');
    await page.getByText('➕ התחל חישוב').click();
    await fillAndSubmitCalculation(page, { endDateOffsetDays: 3 });
    await page.getByText('💾 שמירת התקופה').click();
    await page.waitForTimeout(300);

    expect(dialogs.some((m) => m.includes('שדרוג נדרש'))).toBe(true);

    await page.getByText('היסטוריה').click();
    // still only one row saved
    await expect(page.getByText('₪2,800')).toBeVisible();
  });

  test('deleting a saved stint removes it and frees the free-tier slot', async ({ page }) => {
    page.on('dialog', (d) => d.accept());
    await saveOneCalculation(page);

    await page.getByText('היסטוריה').click();
    await expect(page.getByText('₪2,800')).toBeVisible();
    await page.getByLabel('מחיקת תקופה').click();
    await expect(page.getByText('התקופות השמורות שלכם יופיעו כאן.')).toBeVisible();

    // free-tier slot should be free again — a new save should succeed without the upgrade prompt
    const dialogMessages: string[] = [];
    page.on('dialog', async (d) => {
      dialogMessages.push(d.message());
      await d.accept();
    });
    await page.getByText('חישוב ראשון').click();
    await fillAndSubmitCalculation(page);
    await page.getByText('💾 שמירת התקופה').click();
    await expect(page.getByText('✔ נשמר')).toBeVisible();
  });
});
