import { type Page, type Locator } from '@playwright/test';

export class LosHomePage {
  readonly page: Page;
  readonly welcomeHeading: Locator;
  readonly navBorneoLos: Locator;

  constructor(page: Page) {
    this.page = page;
    this.welcomeHeading = page.getByRole('heading', { name: 'Welcome back to Origination.' });
    this.navBorneoLos = page.getByRole('link', { name: 'Borneo LOS' }).first();
  }
}
