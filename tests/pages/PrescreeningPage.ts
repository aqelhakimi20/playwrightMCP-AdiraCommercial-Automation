import { type Page, type Locator, type FrameLocator, expect } from '@playwright/test';

export interface SpouseData {
  nomorKontak: string;
  jenisKontak: 'Whatsapp' | 'GSM' | 'Telegram';
}

const JENIS_KONTAK_CHECKBOX_ID: Record<SpouseData['jenisKontak'], string> = {
  Whatsapp: 'lens_CB_CP_METHOD_0',
  GSM: 'lens_CB_CP_METHOD_1',
  Telegram: 'lens_CB_CP_METHOD_2',
};

export class PrescreeningPage {
  readonly page: Page;
  readonly frame: FrameLocator;

  readonly primaryApplicantViewMoreLink: Locator;
  readonly pisahHartaSelect: Locator;
  readonly dataPemohonSaveButton: Locator;

  readonly tambahLink: Locator;
  readonly hubunganDenganPemohonCombobox: Locator;
  readonly tipeIdentitasCombobox: Locator;
  readonly uploadIdentitasChooseFileButton: Locator;
  readonly tambahSaveButton: Locator;

  readonly spouseRow: Locator;
  readonly nomorKontakInput: Locator;
  readonly dataPasanganSaveButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.frame = page.frameLocator('#icontab__iframe--CASES');

    this.primaryApplicantViewMoreLink = this.frame.getByRole('link', { name: 'View More' }).first();
    // Select2 widget over a native <select> - drive the native element directly rather than
    // the Select2 UI, same reasoning as NewApplicationPage's Jenis Kredit/Produk selects.
    this.pisahHartaSelect = this.frame.locator('#lens_FC_CIF_SEPERATE_ASSET_FLAG');
    this.dataPemohonSaveButton = this.frame.getByRole('button', { name: 'Save', exact: true });

    // The "Tambah" (add spouse) form is generated fresh with no stable element ids, so its
    // Select2 widgets are scoped by their row's label text instead.
    this.tambahLink = this.frame.getByRole('link', { name: 'Tambah' });
    this.hubunganDenganPemohonCombobox = this.frame
      .getByRole('row')
      .filter({ hasText: 'Hubungan dengan Pemohon' })
      .getByRole('combobox')
      .first();
    this.tipeIdentitasCombobox = this.frame
      .getByRole('row')
      .filter({ hasText: 'Tipe Identitas' })
      .getByRole('combobox')
      .first();
    this.uploadIdentitasChooseFileButton = this.frame
      .getByRole('row')
      .filter({ hasText: 'Upload Identitas' })
      .getByRole('button', { name: 'Choose File' });
    this.tambahSaveButton = this.frame
      .locator('table')
      .filter({ hasText: 'New Record' })
      .getByRole('button', { name: 'Save' });

    // Scoped by position (last data row), not by "Pasangan" text - the Hubungan dengan Pemohon
    // column briefly duplicates across rows during the reload that follows the Tambah save,
    // which made a text-based filter here match both the primary applicant's row and the
    // spouse's row. The spouse is always the most recently appended data row (rows without a
    // View More link are header rows, not data rows).
    this.spouseRow = this.frame
      .getByRole('row')
      .filter({ has: this.frame.getByRole('link', { name: 'View More' }) })
      .last();
    this.nomorKontakInput = this.frame.locator('#lens_FC_CP_TELNO');
    this.dataPasanganSaveButton = this.frame
      .locator('table')
      .filter({ hasText: 'Data Pasangan' })
      .getByRole('button', { name: 'Save' });
  }

  async completeCustomerInfo(pisahHarta: 'Ya' | 'Tidak') {
    await this.primaryApplicantViewMoreLink.click();
    // pisahHartaSelect is the native <select> behind a Select2 widget, which Select2 always
    // keeps hidden (clipped off-screen) - waiting on the Save button confirms the Data Pemohon
    // form has actually rendered instead.
    await expect(this.dataPemohonSaveButton).toBeVisible();
    await this.pisahHartaSelect.selectOption({ label: pisahHarta }, { force: true });

    // Saving the primary applicant's record triggers a native confirm() dialog.
    this.page.once('dialog', (dialog) => dialog.accept());
    await this.dataPemohonSaveButton.click();
    await expect(this.dataPemohonSaveButton).toBeHidden();
  }

  async addSpouseWithKtp(ktpFilePath: string) {
    await this.tambahLink.click();

    await this.hubunganDenganPemohonCombobox.click();
    await this.frame.getByRole('option', { name: 'Pasangan' }).click();

    // Tipe Identitas's options are fetched asynchronously after Jenis Pasangan auto-fills.
    // The combobox itself is already enabled by the time that fetch kicks off, so waiting on
    // its enabled state isn't enough - opening it too early shows "No results found". This app
    // has persistent background network activity, so page.waitForLoadState('networkidle') never
    // resolves here - instead, open the dropdown and retry if it's still empty.
    await this.selectTipeIdentitas('Kartu Tanda Penduduk');

    // Uploading the KTP here, before this record's first save, runs OCR immediately and
    // pre-fills the spouse's own record (name, DOB, ID number, gender) - see completeSpouseInfo.
    const fileChooserPromise = this.page.waitForEvent('filechooser');
    await this.uploadIdentitasChooseFileButton.click();
    const fileChooser = await fileChooserPromise;
    await fileChooser.setFiles(ktpFilePath);

    await this.tambahSaveButton.click();
    // Wait for the "New Record" form to fully unmount before relying on spouseRow - otherwise
    // a subsequent query can race the reload and see a transitional mix of old and new rows.
    await expect(this.tambahSaveButton).toBeHidden();
    await expect(this.spouseRow).toBeVisible();
  }

  // Retries opening the Tipe Identitas dropdown until its options have actually loaded, rather
  // than trusting a page-level wait - see the comment in addSpouseWithKtp for why.
  async selectTipeIdentitas(optionName: string, maxAttempts = 8) {
    const option = this.frame.getByRole('option', { name: optionName });
    const noResults = this.frame.getByText('No results found');

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      await this.tipeIdentitasCombobox.click();
      const loaded = await Promise.race([
        option.waitFor({ state: 'visible', timeout: 2000 }).then(() => true),
        noResults.waitFor({ state: 'visible', timeout: 2000 }).then(() => false),
      ]).catch(() => false);

      if (loaded) {
        await option.click();
        return;
      }
      await this.page.keyboard.press('Escape');
    }

    throw new Error(`Tipe Identitas options never loaded after ${maxAttempts} attempts`);
  }

  async completeSpouseInfo(data: SpouseData) {
    await this.spouseRow.getByRole('link', { name: 'View More' }).click();
    await expect(this.nomorKontakInput).toBeVisible();
    await this.nomorKontakInput.fill(data.nomorKontak);

    // The Jenis Kontak checkboxes (Whatsapp/GSM/Telegram) start disabled and are enabled by a
    // blur handler on Nomor Kontak - filling the field alone doesn't fire that, so blur it
    // explicitly before the checkbox becomes interactable.
    await this.nomorKontakInput.blur();

    // The checkbox <input> itself is visually hidden behind a styled <label> that forwards the
    // click to it - check the input's enabled state, but click its label (the actual visible,
    // clickable element) rather than the input directly.
    const jenisKontakCheckbox = this.frame.locator(`#${JENIS_KONTAK_CHECKBOX_ID[data.jenisKontak]}`);
    await expect(jenisKontakCheckbox).toBeEnabled();
    await this.frame.locator('label').filter({ hasText: data.jenisKontak }).click();
    await expect(jenisKontakCheckbox).toBeChecked();

    await this.dataPasanganSaveButton.click();
    // Neither the error banner's absence nor the Save button disappearing actually proves the
    // save persisted - a genuine save triggers a page refresh: spouseRow disappears while the
    // page reloads, then reappears once it's fully loaded. That hide-then-reappear cycle is the
    // real signal; without it, the data isn't actually saved even if the form looked done.
    await expect(this.spouseRow).toBeHidden();
    await expect(this.spouseRow).toBeVisible();
  }
}
