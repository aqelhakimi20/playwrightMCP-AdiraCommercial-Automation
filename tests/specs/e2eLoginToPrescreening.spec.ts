import path from 'path';
import { test, expect } from '@playwright/test';
import { loginToBorneoLos } from '../utils/login';
import { createNewApplication } from '../utils/createNewApplication';
import { completePrescreening } from '../utils/prescreening';
import { DedupPage } from '../pages/DedupPage';
import { type SpouseData } from '../pages/PrescreeningPage';
import newAppData from '../data/newAppData.json';

test.describe('End-to-End - Login through Pre-Screening Stage - Borneo LOS', () => {
  test('internal user can log in, create a Commercial application, and complete Input Spouse / Guarantor Data', async ({
    page,
  }) => {
    const username = process.env.LOS_USERNAME;
    const password = process.env.LOS_PASSWORD;
    test.skip(!username || !password, 'Set LOS_USERNAME and LOS_PASSWORD in .env to run this test.');

    const data = newAppData[0];
    const ktpFilePath = path.resolve(__dirname, '../../ktp', data.ktpFile);
    const spouseKtpFilePath = path.resolve(__dirname, '../../ktp', data.spouse.ktpFile);

    await loginToBorneoLos(page, username!, password!);
    await createNewApplication(page, data, ktpFilePath);

    const dedupPage = new DedupPage(page);
    await dedupPage.submit();

    const prescreeningPage = await completePrescreening(
      page,
      { pisahHarta: data.pisahHarta as 'Ya' | 'Tidak', spouse: data.spouse as SpouseData },
      spouseKtpFilePath,
    );

    await expect(prescreeningPage.spouseRow).toBeVisible();

    console.log('Created case URL:', page.url());
  });
});
