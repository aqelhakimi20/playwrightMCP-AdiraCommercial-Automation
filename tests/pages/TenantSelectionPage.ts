import { type Page, type Locator } from '@playwright/test';

export class TenantSelectionPage {
  readonly page: Page;
  readonly externalLink: Locator;
  readonly internalLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.externalLink = page.getByRole('link', { name: 'Sign in with External' });
    this.internalLink = page.getByRole('link', { name: 'Sign in with internal' });
  }

  async goto(app: string) {
    await this.page.goto(`/jsso/api/public/sso?app=${app}`);
  }

  async selectExternal() {
    await this.externalLink.click();
  }

  async selectInternal() {
    await this.internalLink.click();
  }
}
