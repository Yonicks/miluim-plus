import { test, expect } from '@playwright/test';
import { completeOnboarding, fillAndSubmitCalculation, goToTab } from './helpers';

// Callers must register their own single `page.on('dialog', ...)` handler
// before calling this — Playwright only allows one handler per dialog, and
// this flow triggers a "saved" alert along the way.
async function saveAndOpenChecklist(page: import('@playwright/test').Page) {
  await page.getByText('➕ התחל חישוב').click();
  await fillAndSubmitCalculation(page);
  await page.getByText('💾 שמירת התקופה').click();
  await page.getByText('📋 רשימת המשימות לתקופה זו').click();
  await page.waitForURL(/\/checklist\//);
}

test.describe('checklist', () => {
  test.beforeEach(async ({ page }) => {
    await completeOnboarding(page);
    page.on('dialog', (d) => d.accept());
  });

  test('shows all four checklist items and a 0/4 progress count', async ({ page }) => {
    await saveAndOpenChecklist(page);
    await expect(page.getByText(/0\/4 הושלמו/)).toBeVisible();
    await expect(page.getByText('קבלת אישור מעסיק על תקופת השירות (טופס 3010)')).toBeVisible();
    await expect(page.getByText(/הגשת תביעה אישית/)).toBeVisible();
  });

  test('checking an item off updates the progress count', async ({ page }) => {
    await saveAndOpenChecklist(page);
    await page.getByRole('checkbox').first().click();
    await expect(page.getByText(/1\/4 הושלמו/)).toBeVisible();
  });

  test('attempting a reminder degrades gracefully rather than crashing or lying about success', async ({ page }) => {
    // Real notification *scheduling* has no web implementation in
    // expo-notifications (there's no native module to bridge to in a
    // browser) — scheduleChecklistReminder's try/catch correctly reports
    // failure here rather than throwing or silently pretending it worked.
    // This exercises exactly that degrade-gracefully path (the app's own
    // stated convention), not the native success path, which isn't
    // reachable from a browser and belongs to a native/device-level test.
    const dialogs: string[] = [];
    page.on('dialog', (d) => dialogs.push(d.message()));
    await saveAndOpenChecklist(page);

    await page.getByText('⏰ הזכר לי').first().click();
    await expect(page.getByText('⏰ הזכר לי')).toHaveCount(4);
    expect(dialogs.some((m) => m.includes('לא ניתן לקבוע תזכורת'))).toBe(true);
  });

  test('turning reminders off in Settings hides the per-item reminder buttons', async ({ page }) => {
    await goToTab(page, 'settings');
    await page.getByLabel('תזכורות').click();
    await goToTab(page, 'home');

    await saveAndOpenChecklist(page);
    await expect(page.getByText('🔕 תזכורות כבויות — הפעילו אותן בהגדרות')).toBeVisible();
    await expect(page.getByText('⏰ הזכר לי')).toHaveCount(0);
  });
});
