import { defineConfig, devices } from '@playwright/test';

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
import dotenv from 'dotenv';
import path from 'path';
dotenv.config({ path: path.resolve(__dirname, '.env') });

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './tests',
  /* Borneo LOS's KTP/ICR OCR step alone can take up to ~60s (it completes
   * asynchronously after an immediate ~2.7s HTTP ack), on top of login and
   * wizard navigation - the default 30s per-test timeout isn't enough. */
  timeout: 180000,
  /* Wizard tab transitions in Borneo LOS occasionally take longer than the
   * default 5s to render, and the KTP/ICR OCR step and Data Pemohon save can
   * each take up to ~60s - raise the default ceiling for every web-first
   * assertion (toBeVisible/toBeHidden/etc.) across the suite. */
  expect: {
    timeout: 60000,
  },
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* All specs log in with the same shared LOS test account, and Borneo LOS
   * invalidates a user's other sessions on login - concurrent test runs would
   * keep kicking each other out. Force a single worker everywhere. */
  workers: 1,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: 'html',
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('')`. */
    baseURL: 'https://borneo-dev-apps-ocp.adira.co.id',

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',

    /* Always run with a visible browser window. */
    headless: false,

    /* Ignore HTTPS certificate errors. */
    ignoreHTTPSErrors: true,

    /* Disable fixed viewport so the browser window can be maximized. */
    viewport: null,

    /* Launch the browser window maximized. */
    launchOptions: {
      args: ['--start-maximized'],
    },
  },

  /* Configure projects for major browsers */
  projects: [
    {
      name: 'chrome',
      use: {
        ...devices['Desktop Chrome'],
        channel: 'chrome',
        viewport: null,
        deviceScaleFactor: undefined,
      },
    },
  ],

  /* Run your local dev server before starting the tests */
  // webServer: {
  //   command: 'npm run start',
  //   url: 'http://localhost:3000',
  //   reuseExistingServer: !process.env.CI,
  // },
});
