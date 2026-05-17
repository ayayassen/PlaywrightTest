import { defineConfig, devices } from '@playwright/test';

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
// import dotenv from 'dotenv';
// import path from 'path';
// dotenv.config({ path: path.resolve(__dirname, '.env') });

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './tests',

  // Per-test timeout — raised to 60 s so teardown never exceeds the budget.
  // TC-016 overrides to 90 s via test.setTimeout() for its own loop.
  timeout: 60_000,

  expect: { timeout: 15_000 },

  // Sign-up tests share external state (same origin, shared emails) — run sequentially.
  fullyParallel: false,

  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 1,
  workers: process.env.CI ? 1 : undefined,

  reporter: [['html', { outputFolder: 'playwright-report', open: 'never' }], ['list']],

  use: {
    // Cap individual actions so a hung click/fill can't consume the full test budget.
    actionTimeout: 15_000,

    // swapi.dev TLS certificate is expired — needed when the swapi tests run
    // under this config (e.g. plain `npx playwright test`).
    ignoreHTTPSErrors: true,

    baseURL: 'https://ship.freightos.com',
    // Limit artifact recording to CI — finalization runs inside the test timeout
    // budget and can exhaust it on a heavy SPA even when the test passes.
    trace: process.env.CI ? 'retain-on-failure' : 'off',
    screenshot: 'only-on-failure',
    video: process.env.CI ? 'retain-on-failure' : 'off',
    // Block service-worker registration — SPAs register SWs that prevent
    // context.close() from completing quickly, causing teardown timeouts.
    serviceWorkers: 'block',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
    {
      name: 'mobile',
      use: { ...devices['iPhone SE'] },
      testMatch: '**/tc014-016*',
    },
  ],
});
