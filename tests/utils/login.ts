import { type Page, expect } from '@playwright/test';
import { TenantSelectionPage } from '../pages/TenantSelectionPage';
import { SsoLoginPage } from '../pages/SsoLoginPage';
import { AppChooserPage } from '../pages/AppChooserPage';
import { LosHomePage } from '../pages/LosHomePage';
import jssoData from '../data/jssoData.json';

export async function loginToBorneoLos(page: Page, username: string, password: string) {
  const tenantSelectionPage = new TenantSelectionPage(page);
  const ssoLoginPage = new SsoLoginPage(page);
  const appChooserPage = new AppChooserPage(page);
  const losHomePage = new LosHomePage(page);

  await tenantSelectionPage.goto(jssoData.app);
  await expect(page).toHaveTitle(jssoData.expected.tenantSelectionTitle);

  await tenantSelectionPage.selectInternal();
  await expect(page).toHaveTitle(jssoData.expected.ssoLoginTitle);

  await ssoLoginPage.login(username, password);

  // The route to LOS home can pass through a "session already active elsewhere"
  // prompt (possibly more than once, since the JSSO gateway and Borneo LOS each
  // hold their own session) and/or the generic JSSO app chooser, in any order,
  // before settling. React to whichever shows up until the welcome heading lands.
  const nextStep = losHomePage.welcomeHeading
    .or(ssoLoginPage.continueSessionButton)
    .or(appChooserPage.chooserHeading);

  while (!(await losHomePage.welcomeHeading.isVisible())) {
    await expect(nextStep.first()).toBeVisible();
    if (await ssoLoginPage.continueSessionButton.isVisible()) {
      await ssoLoginPage.continueSessionButton.click();
    } else if (await appChooserPage.chooserHeading.isVisible()) {
      await appChooserPage.openLos();
    }
  }

  // A "message of the day" popover can appear after login and stays positioned
  // over the page content, intercepting clicks on whatever happens to sit
  // underneath it (e.g. a wizard's Save button) until it's dismissed.
  const markMotdAsRead = page.locator('.motd__mark-as-read');
  if (await markMotdAsRead.isVisible()) {
    await markMotdAsRead.click();
  }

  return losHomePage;
}
