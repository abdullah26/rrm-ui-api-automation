import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: './tests',
  timeout: 45_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'https://www.demoblaze.com',
    actionTimeout: 10_000,
    navigationTimeout: 20_000,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium', testIgnore: '**/api/**', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', testIgnore: '**/api/**', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', testIgnore: '**/api/**', use: { ...devices['Desktop Safari'] } },
    {
      name: 'api', testMatch: '**/api/**/*.spec.ts',
      use: {
        baseURL: 'https://thinking-tester-contact-list.herokuapp.com',
        // API traces can contain disposable account passwords and bearer tokens.
        trace: 'off',
      },
    },
  ],
});
