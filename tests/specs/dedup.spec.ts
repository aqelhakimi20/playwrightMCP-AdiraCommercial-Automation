import { test, expect } from '@playwright/test';
import { loginToBorneoLos } from '../utils/login';
import { DedupPage } from '../pages/DedupPage';

test.describe('Dedup Stage - Review Data Dukcapil - Borneo LOS', () => {
  test('internal user can submit an existing case past Review Data Dukcapil', async ({ page }) => {
    const username = process.env.LOS_USERNAME;
    const password = process.env.LOS_PASSWORD;
    const caseId = process.env.LOS_CASE_ID;
    test.skip(!username || !password, 'Set LOS_USERNAME and LOS_PASSWORD in .env to run this test.');
    test.skip(!caseId, 'Set LOS_CASE_ID in .env to run this test.');

    await loginToBorneoLos(page, username!, password!);

    const dedupPage = new DedupPage(page);
    await dedupPage.goto(caseId!);
    await expect(dedupPage.submitButton).toBeVisible();

    await dedupPage.submit();

    await expect(dedupPage.dataKonsumenTab).toBeVisible();
  });
});
