import { defineConfig, devices } from '@playwright/test';

/**
 * This is a native-only Expo app; Playwright drives the Expo web build
 * (react-native-web) as an e2e target for the flows that make sense there.
 * Native-only concerns (AdMob, RevenueCat, push notifications, the real
 * date picker) are stubbed or degrade gracefully on web — see
 * src/lib/alert.ts and DateField's web branch.
 */
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  timeout: 30_000,
  use: {
    baseURL: 'http://localhost:8081',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    viewport: { width: 420, height: 844 },
    // Optional escape hatch for environments with a pre-installed browser
    // whose revision doesn't match this Playwright version's expected build
    // (rather than re-downloading one) — set PLAYWRIGHT_CHROMIUM_PATH to
    // point at it. Unset in normal use; `npx playwright install chromium`
    // is the standard path.
    launchOptions: process.env.PLAYWRIGHT_CHROMIUM_PATH
      ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH }
      : {},
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: 'CI=1 npx expo start --web',
    url: 'http://localhost:8081',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    stdout: 'pipe',
    stderr: 'pipe',
  },
});
