import path from 'path';
import { test, expect } from '@playwright/test';
import { loginToBorneoLos } from '../utils/login';
import { completePrescreening } from '../utils/prescreening';
import { DedupPage } from '../pages/DedupPage';
import { type SpouseData } from '../pages/PrescreeningPage';
import newAppData from '../data/newAppData.json';

test.describe('Pre-Screening Stage - Input Spouse / Guarantor Data - Borneo LOS', () => {
  test('internal user can complete Input Spouse / Guarantor Data on an existing case', async ({ page }) => {
    const username = process.env.LOS_USERNAME;
    const password = process.env.LOS_PASSWORD;
    const caseId = process.env.LOS_PRESCREENING_CASE_ID;
    test.skip(!username || !password, 'Set LOS_USERNAME and LOS_PASSWORD in .env to run this test.');
    test.skip(!caseId, 'Set LOS_PRESCREENING_CASE_ID in .env to run this test.');

    const data = newAppData[0];
    const spouseKtpFilePath = path.resolve(__dirname, '../../ktp', data.spouse.ktpFile);

    await loginToBorneoLos(page, username!, password!);

    const dedupPage = new DedupPage(page);
    await dedupPage.goto(caseId!);

    const prescreeningPage = await completePrescreening(
      page,
      { pisahHarta: data.pisahHarta as 'Ya' | 'Tidak', spouse: data.spouse as SpouseData },
      spouseKtpFilePath,
    );

    await expect(prescreeningPage.spouseRow).toBeVisible();
  });
});
