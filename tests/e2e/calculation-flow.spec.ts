import { test, expect } from '@playwright/test';
import { completeOnboarding, fillAndSubmitCalculation } from './helpers';

test.describe('new calculation -> results', () => {
  test.beforeEach(async ({ page }) => {
    await completeOnboarding(page);
  });

  test('a 7-day employed stint calculates the expected total and shows a breakdown', async ({ page }) => {
    await page.getByText('➕ התחל חישוב').click();
    await fillAndSubmitCalculation(page, { endDateOffsetDays: 6, income: '12000' });

    // dailyRate = 12000*3/90 = 400; remainder 0 (7 % 7) -> 0 supplement days -> total = 400*7 = 2800
    await expect(page.getByText('₪2,800')).toBeVisible();
    await expect(page.getByText('הערכת תגמול משוער ל-7 ימי שירות')).toBeVisible();
    await expect(page.getByText('תגמול בסיס יומי')).toBeVisible();
    await expect(page.getByText('כפוף לאישור המוסד לביטוח לאומי — הערכה בלבד')).toBeVisible();
  });

  test('self-employed status shows the self-employed supplement line', async ({ page }) => {
    await page.getByText('➕ התחל חישוב').click();
    await fillAndSubmitCalculation(page, { status: 'self_employed', endDateOffsetDays: 6, income: '10000' });
    await expect(page.getByText(/תוספת עצמאים/)).toBeVisible();
  });

  test('the calculate button stays disabled until a required income is entered', async ({ page }) => {
    await page.getByText('➕ התחל חישוב').click();
    const submit = page.getByText('חשבו עכשיו');
    await expect(submit).toBeDisabled();
    await page.getByPlaceholder('₪ 0').fill('9000');
    await expect(submit).toBeEnabled();
  });

  test('"use an estimate" link removes the income requirement', async ({ page }) => {
    await page.getByText('➕ התחל חישוב').click();
    await page.getByText('לא בטוח/ה? השתמשו בהערכה ←').click();
    await expect(page.getByText('נשתמש בהערכת התגמול המינימלי')).toBeVisible();
    await expect(page.getByText('חשבו עכשיו')).toBeEnabled();
  });

  test('breakdown is blurred until the rewarded-ad unlock flow completes', async ({ page }) => {
    page.on('dialog', (d) => d.accept());
    await page.getByText('➕ התחל חישוב').click();
    await fillAndSubmitCalculation(page);
    await expect(page.getByText('🔒 צפייה בפירוט המלא (פרסומת קצרה)')).toBeVisible();
    await page.getByText('🔒 צפייה בפירוט המלא (פרסומת קצרה)').click();
    // simulated ad flow resolves via the (mocked) confirm dialog, unlocking the breakdown
    await expect(page.getByText('🔒 צפייה בפירוט המלא (פרסומת קצרה)')).not.toBeVisible();
  });

  test('saving a calculation confirms and enables the checklist CTA', async ({ page }) => {
    page.on('dialog', (d) => d.accept());
    await page.getByText('➕ התחל חישוב').click();
    await fillAndSubmitCalculation(page);
    await page.getByText('💾 שמירת התקופה').click();
    await expect(page.getByText('✔ נשמר')).toBeVisible();
    await expect(page.getByText('📋 רשימת המשימות לתקופה זו')).toBeVisible();
  });
});
