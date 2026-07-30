import { type Page, type Locator, expect } from '@playwright/test';

export class DedupPage {
  readonly page: Page;
  readonly submitButton: Locator;
  readonly dataKonsumenTab: Locator;

  constructor(page: Page) {
    this.page = page;

    this.submitButton = page.getByRole('button', { name: 'Submit', exact: true });
    // The next task ("Input Spouse / Guarantor Data") is the signal that
    // submit actually advanced the case - it renders this same Data Konsumen
    // tab, so its appearance means the workflow moved forward.
    this.dataKonsumenTab = page.getByText('Data Konsumen', { exact: true });
  }

  async goto(cid: string) {
    await this.page.goto(`/los/z/Cases/details.php?cid=${cid}`);
  }

  async submit() {
    // Unlike PROCEED further down the workflow, submitting from Review Data
    // Dukcapil doesn't trigger a native confirm() dialog - it navigates
    // straight to the next task, sometimes via a transient intermediate
    // "?reset=1" redirect before landing on the real case details page, which
    // can take longer than the default 10s assertion timeout.
    await this.submitButton.click();
    await expect(this.dataKonsumenTab).toBeVisible();
  }
}
