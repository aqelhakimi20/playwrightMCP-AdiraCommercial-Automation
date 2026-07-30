import { test, expect } from '@playwright/test';
import { loginToBorneoLos } from '../utils/login';

test.describe('JSSO Internal Login - Borneo LOS', () => {
  test('internal user can log in to Borneo LOS', async ({ page }) => {
    const username = process.env.LOS_USERNAME;
    const password = process.env.LOS_PASSWORD;
    test.skip(!username || !password, 'Set LOS_USERNAME and LOS_PASSWORD in .env to run this test.');

    const losHomePage = await loginToBorneoLos(page, username!, password!);

    await expect(losHomePage.welcomeHeading).toBeVisible();
  });
});
