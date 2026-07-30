import { test, expect } from '@playwright/test';

test.use({
  ignoreHTTPSErrors: true,
  viewport: {
    height: 1080,
    width: 1920
  }
});

test('test', async ({ page }) => {
  await page.goto('https://borneo-dev-apps-ocp.adira.co.id/jsso/api/public/sso?app=los');
  await page.getByRole('link', { name: 'Sign in with internal' }).click();
  await page.getByRole('textbox', { name: 'Username' }).click();
  await page.getByRole('textbox', { name: 'Username' }).fill('10047641');
  await page.getByRole('textbox', { name: 'Password' }).click();
  await page.getByRole('textbox', { name: 'Password' }).fill('PasswordDefault123!');
  await page.getByRole('button', { name: 'Masuk →' }).click();
  await page.getByRole('button', { name: 'Login and remove all other' }).click();
  await page.getByRole('link', { name: 'A Loan Origination System' }).click();
  await page.goto('https://borneo-dev-apps-ocp.adira.co.id/los/z/Home/index.php?in=1');
  await page.locator('.navigation__item.navigation__item--cases > .navigation__button').first().click();
  await page.getByRole('cell', { name: '8154', exact: true }).click();
  await page.locator('.navigation__item.navigation__item--cases > .navigation__button').first().click();
  await page.locator('#trcase_list5').getByRole('cell', { name: 'BUDI SANTOSO' }).click();
  await page.locator('.navigation__item.navigation__item--cases > .navigation__button').first().click();
  await page.getByRole('cell', { name: '8145', exact: true }).click();
  await page.locator('#icontab__iframe--CASES').contentFrame().locator('#trcifDetailsHdr2').getByRole('link', { name: 'View More' }).click();
  await page.locator('#icontab__iframe--CASES').contentFrame().locator('#lens_FC_CP_TELNO').click();
  await page.locator('#icontab__iframe--CASES').contentFrame().locator('#lens_FC_CP_TELNO').fill('081928374123');
  await page.locator('#icontab__iframe--CASES').contentFrame().getByRole('row', { name: 'Save     Batal' }).click();
  await page.locator('#icontab__iframe--CASES').contentFrame().getByText('Whatsapp').click();
  await page.locator('#icontab__iframe--CASES').contentFrame().getByRole('cell', { name: 'Save     Batal' }).locator('input[name="lens_editsave"]').click();
  await page.locator('#icontab__iframe--CASES').contentFrame().locator('#trcifDetailsHdr2').getByRole('link', { name: 'View More' }).click();
  await page.locator('#icontab__iframe--CASES').contentFrame().getByRole('cell', { name: 'Save     Batal' }).locator('input[name="lens_editsave"]').click();
  await page.locator('#icontab__iframe--CASES').contentFrame().locator('#trcifDetailsHdr2').getByRole('link', { name: 'View More' }).click();
  await page.locator('#icontab__iframe--CASES').contentFrame().getByRole('cell', { name: 'Save     Batal' }).locator('input[name="lens_editsave"]').click();
  await page.locator('#icontab__iframe--CASES').contentFrame().locator('#trcifDetailsHdr2').getByRole('link', { name: 'View More' }).click();
  await page.goto('https://borneo-dev-apps-ocp.adira.co.id/los/z/Cases/details.php?cid=8145');
  await page.locator('#icontab__iframe--CASES').contentFrame().locator('#trcifDetailsHdr2').getByRole('link', { name: 'View More' }).click();
  await page.locator('#icontab__iframe--CASES').contentFrame().getByRole('cell', { name: 'Save     Batal' }).locator('input[name="lens_editsave"]').click();
  await page.locator('#icontab__iframe--CASES').contentFrame().locator('#trcifDetailsHdr2').getByRole('link', { name: 'View More' }).click();
  await page.locator('#icontab__iframe--CASES').contentFrame().getByRole('cell', { name: 'Save     Batal' }).locator('input[name="lens_editsave"]').click();
  await page.goto('https://borneo-dev-apps-ocp.adira.co.id/los/z/Cases/details.php?cid=8145');
});