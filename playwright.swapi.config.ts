import { defineConfig } from '@playwright/test';

/**
 * Dedicated Playwright config for SWAPI API test suite.
 * Run with: npx playwright test --config=playwright.swapi.config.ts
 *
 * Kept separate from the existing UI config (playwright.config.ts) so that
 * browser projects, base URLs, and retries do not bleed across suites.
 */
export default defineConfig({
  testDir: './tests/swapi',
  timeout: 30_000,
  expect: { timeout: 10_000 },

  // API tests are stateless and safe to parallelise fully.
  fullyParallel: true,
  workers: 4,

  // Retry once on CI to absorb transient network blips; never locally to keep
  // the feedback loop tight.
  retries: process.env.CI ? 1 : 0,
  forbidOnly: !!process.env.CI,

  reporter: [
    ['html', { outputFolder: 'playwright-report/swapi', open: 'never' }],
    ['list'],
  ],

  use: {
    baseURL: 'https://swapi.dev',
    extraHTTPHeaders: {
      Accept: 'application/json',
    },
    // swapi.dev's TLS certificate is expired as of 2025. This flag lets the
    // test suite continue to run against the live API while that defect persists.
    // Remove when the cert is renewed — TC-003 in security.spec.ts documents this risk.
    ignoreHTTPSErrors: true,
  },

  // Single project: API tests have no browser matrix.
  projects: [
    {
      name: 'swapi-api',
    },
  ],
});
