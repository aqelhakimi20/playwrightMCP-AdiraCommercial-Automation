import { type Page, type Locator } from '@playwright/test';

export class AppChooserPage {
  readonly page: Page;
  readonly chooserHeading: Locator;
  readonly losLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.chooserHeading = page.getByRole('heading', { name: 'Choose an application' });
    this.losLink = page.getByRole('link', { name: 'Borneo LOS' });
  }

  async openLos() {
    await this.losLink.click();
  }
}
