import path from 'path';
import { test } from '@playwright/test';
import { loginToBorneoLos } from '../utils/login';
import { createNewApplication } from '../utils/createNewApplication';
import newAppData from '../data/newAppData.json';

test.describe('Create New Application - Borneo LOS', () => {
  test('internal user can create a Commercial application', async ({ page }) => {
    const username = process.env.LOS_USERNAME;
    const password = process.env.LOS_PASSWORD;
    test.skip(!username || !password, 'Set LOS_USERNAME and LOS_PASSWORD in .env to run this test.');

    const data = newAppData[0];
    const ktpFilePath = path.resolve(__dirname, '../../ktp', data.ktpFile);

    await loginToBorneoLos(page, username!, password!);
    await createNewApplication(page, data, ktpFilePath);

    console.log('Created case URL:', page.url());
  });
});
