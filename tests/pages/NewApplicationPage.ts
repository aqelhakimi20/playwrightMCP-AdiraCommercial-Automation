import { type Page, type Locator, type FrameLocator, expect } from '@playwright/test';

export interface KtpOverride {
  nama: string;
  nomorKontak: string;
}

export class NewApplicationPage {
  readonly page: Page;
  readonly frame: FrameLocator;

  readonly newApplicationTypeStepReady: Locator;
  readonly jenisKreditSelect: Locator;
  readonly individuOption: Locator;
  readonly lembagaOption: Locator;
  readonly newApplicationTypeSaveButton: Locator;
  readonly newApplicationTypeResetButton: Locator;

  readonly chooseKtpFileButton: Locator;
  readonly icrSaveButton: Locator;
  readonly icrSuccessMessage: Locator;
  readonly icrFailureMessage: Locator;
  readonly icrResetButton: Locator;

  readonly noIdentitasInput: Locator;
  readonly namaInput: Locator;
  readonly nomorKontakInput: Locator;
  readonly dataPemohonSaveButton: Locator;

  readonly productStepReady: Locator;
  readonly jenisPembiayaanSelect: Locator;
  readonly produkSelect: Locator;
  readonly objekInput: Locator;
  readonly kegiatanUsahaInput: Locator;
  readonly groupObjekInput: Locator;
  readonly caraPembiayaanInput: Locator;
  readonly createButton: Locator;
  readonly permissionErrorMessage: Locator;

  readonly newApplicationTypeTab: Locator;

  constructor(page: Page) {
    this.page = page;
    this.frame = page.frameLocator('#icontab__iframe--NEWAPP');

    // Jenis Kredit / Jenis Pembiayaan / Produk are Select2 widgets: Select2 only
    // shows its enhanced UI once its own JS has finished initializing, and hides
    // it again whenever the underlying native <select> is momentarily display:none.
    // Driving the native <select> directly with selectOption() is unaffected by
    // that enhancement's timing and still fires the change event Select2 (and the
    // page's own cascading auto-fill handlers) listen for.
    this.newApplicationTypeStepReady = this.frame.getByText('Pilih Jenis Kredit');
    this.jenisKreditSelect = this.frame.locator('#lens_FC_JENISKREDIT');
    this.individuOption = this.frame.locator('label').filter({ hasText: 'INDIVIDU' });
    this.lembagaOption = this.frame.locator('label').filter({ hasText: 'LEMBAGA' });
    this.newApplicationTypeSaveButton = this.frame.getByRole('button', { name: 'Save' });
    this.newApplicationTypeResetButton = this.frame.getByRole('button', { name: 'Reset' });

    this.chooseKtpFileButton = this.frame.getByRole('button', { name: 'Choose File' });
    // The Data Pemohon form's own Save button can already be present in the DOM
    // alongside this one, so an unscoped getByRole('button', { name: 'Save' })
    // is ambiguous (strict-mode violation). Lens generates a `lens_submit_<formName>`
    // class on each form's submit input - #LensBM_createApplicationIcr (which this
    // used to scope into) doesn't exist until *after* this button is clicked, so
    // scope to the button's own class instead.
    this.icrSaveButton = this.frame.locator('input.lens_submit_createApplicationIcr');
    this.icrSuccessMessage = this.frame.getByText('Berhasil! Hasil ICR Terbaca');
    // The ICR service can fail in more than one way - a low-confidence OCR read,
    // or the ICR integration call itself failing outright - and both are
    // transient service hiccups on this KTP file rather than a genuinely
    // unusable one (the same file has OCR'd fine on other runs), so both are
    // handled by resetting the ICR step and re-uploading rather than failing
    // outright.
    this.icrFailureMessage = this.frame
      .getByText('Gagal! Hasil ICR Tidak Terbaca')
      .or(this.frame.getByText('Integrasi dengan ICR tidak berhasil'));
    // #resetButton is a duplicate id shared with the (later-appearing) Data Pemohon form's own
    // Reset button, so an unscoped locator is ambiguous once that form also exists - scope to
    // the ICR panel's container, which (like #LensBM_createApplicationIcr above) only exists
    // once we're past the initial upload.
    this.icrResetButton = this.frame.locator('#LensBM_createApplicationIcr').locator('#resetButton');

    this.noIdentitasInput = this.frame.locator('#lens_FC_NOIDENTITAS');
    this.namaInput = this.frame.locator('#lens_FC_NAMASESUAIIDENTITAS');
    this.nomorKontakInput = this.frame.locator('#lens_FJ_NOMORHANDPHONE');
    // The form's class is suffixed by nasabah type (e.g. ...CustDetailsINDIVIDUAL
    // vs ...CustDetailsLEMBAGA), so match on the common prefix rather than hardcoding
    // one. The page renders a second, hidden copy of this same input alongside the
    // live one, so the match must be restricted to the visible element.
    this.dataPemohonSaveButton = this.frame.locator(
      'input[class*="lens_submit_createApplicationCustDetails"]:visible',
    );

    this.productStepReady = this.frame.getByText('Produk', { exact: true });
    this.jenisPembiayaanSelect = this.frame.locator('#lens_FC_JENISPEMBIAYAAN');
    this.produkSelect = this.frame.locator('#lens_FC_PRODUK');
    // Objek/Kegiatan Usaha/Group Objek/Cara Pembiayaan auto-fill from Produk's own change
    // handler - selectProduk() waits on these before returning, since Create can be
    // clicked before that handler finishes filling them in.
    this.objekInput = this.frame.locator('#vislens_FC_OBJEK');
    this.kegiatanUsahaInput = this.frame.locator('#vislens_FC_KEGIATANUSAHA');
    this.groupObjekInput = this.frame.locator('#vislens_FC_GROUPOBJEK');
    this.caraPembiayaanInput = this.frame.locator('#vislens_FC_JENISKEGIATANUSAHA');
    this.createButton = this.frame.getByRole('button', { name: 'Create' });
    // A stale session token occasionally makes the Create submit fail with
    // this permission error instead of creating the case.
    this.permissionErrorMessage = this.frame.getByText("You don't have permission to access this page");

    this.newApplicationTypeTab = page.getByText('New Application Type', { exact: true });
  }

  async goto() {
    await this.page.goto('/los/z/NewApp/?_in_=1');
    // The wizard remembers the last active tab server-side per user session, so a
    // fresh navigation can occasionally land on ICR/Product instead of the first
    // step. Only switch tabs if that happened - clicking the already-active tab
    // reloads its iframe for no reason.
    if (!(await this.newApplicationTypeStepReady.isVisible())) {
      await this.newApplicationTypeTab.click();
    }
    await expect(this.newApplicationTypeStepReady).toBeVisible();

    // This wizard holds one persistent in-progress draft per session; a previous
    // run that didn't reach Create leaves it behind for the next run to resume
    // instead of starting fresh. A Reset button next to Save is the signal that
    // Jenis Kredit is already filled in from such a leftover draft.
    if (await this.newApplicationTypeResetButton.isVisible()) {
      await this.newApplicationTypeResetButton.click();
      await expect(this.newApplicationTypeStepReady).toBeVisible();
    }
  }

  async selectJenisKredit(value: string) {
    await this.jenisKreditSelect.selectOption({ label: value }, { force: true });
  }

  async selectJenisNasabah(value: string) {
    await (value === 'INDIVIDU' ? this.individuOption : this.lembagaOption).click();
  }

  async saveNewApplicationType() {
    await this.newApplicationTypeSaveButton.click();
    await expect(this.chooseKtpFileButton).toBeVisible();
  }

  // Returns the ICR outcome rather than retrying in place - "Integrasi dengan ICR tidak
  // berhasil..." leaves the wizard needing a full redo (see createNewApplication.ts), not just
  // another upload attempt on this same step.
  async uploadKtp(filePath: string): Promise<'success' | 'failure'> {
    const fileChooserPromise = this.page.waitForEvent('filechooser');
    await this.chooseKtpFileButton.click();
    const fileChooser = await fileChooserPromise;
    await fileChooser.setFiles(filePath);

    await this.icrSaveButton.click();
    // OCR extraction runs server-side; wait for it to finish before touching the resulting Data
    // Pemohon form, otherwise navigating away too soon aborts the in-flight upload request and
    // the KTP never actually persists. That form renders either way, even on failure - it's just
    // left empty for manual entry (the failure text literally ends "...atau input secara
    // manual") - so No Identitas merely becoming visible isn't proof OCR succeeded, only that
    // the form appeared. Require it to actually hold a value instead, and race that against the
    // (not-always-rendered) success banner and the failure message.
    const noIdentitasPopulated = expect(this.noIdentitasInput)
      .not.toHaveValue('')
      .then(() => 'success' as const)
      .catch(() => new Promise<'success' | 'failure'>(() => {}));

    return Promise.race([
      this.icrSuccessMessage.waitFor({ state: 'visible' }).then(() => 'success' as const),
      noIdentitasPopulated,
      this.icrFailureMessage.first().waitFor({ state: 'visible' }).then(() => 'failure' as const),
    ]);
  }

  async fillDataPemohon(data: KtpOverride) {
    // No Identitas and Tanggal Lahir are already derived from the uploaded KTP via ICR/OCR -
    // only override the fields OCR doesn't populate (Nama is kept as an override; Nomor Kontak
    // isn't on the KTP at all).
    await this.namaInput.fill(data.nama);
    await this.nomorKontakInput.fill(data.nomorKontak);
  }

  async saveDataPemohon() {
    await this.dataPemohonSaveButton.click();
    await expect(this.createButton).toBeVisible();
  }

  async selectJenisPembiayaan(value: string) {
    await this.jenisPembiayaanSelect.selectOption({ label: value }, { force: true });
  }

  async selectProduk(value: string) {
    // Produk's options populate asynchronously after Jenis Pembiayaan is selected - the select
    // itself is already visible/enabled before that fetch finishes, so selectOption({label})
    // alone can't be trusted to wait for the specific option to actually exist yet. Wait for
    // the named option itself first, same reasoning as Tipe Identitas' async load elsewhere.
    const option = this.produkSelect.locator('option', { hasText: value });
    await option.first().waitFor({ state: 'attached' });
    const optionValue = await option.first().getAttribute('value');
    await this.produkSelect.selectOption(optionValue!, { force: true });

    // Objek/Kegiatan Usaha/Group Objek/Cara Pembiayaan start empty and are filled in by
    // Produk's own change handler - wait for that to actually happen before returning, rather
    // than assuming it already has.
    await expect(this.objekInput).not.toHaveValue('');
    await expect(this.kegiatanUsahaInput).not.toHaveValue('');
    await expect(this.groupObjekInput).not.toHaveValue('');
    await expect(this.caraPembiayaanInput).not.toHaveValue('');
  }

  async createApplication(jenisPembiayaan: string, produk: string) {
    await this.createButton.click();
    // The Create button can disappear even when creation actually failed
    // server-side (a stale session token produces a "You don't have
    // permission to access this page" error in place of the form) - that is
    // not a reliable success signal. A genuine success navigates the whole
    // page (not just the iframe) to the newly created case's detail view, so
    // race the real success signal against the known failure signal.
    const outcome = await Promise.race([
      this.page.waitForURL('**/los/z/Cases/details.php**').then(() => 'success' as const),
      this.permissionErrorMessage.waitFor({ state: 'visible' }).then(() => 'permissionError' as const),
    ]);

    if (outcome === 'permissionError') {
      // Reloading clears the stale token; redo the product step and retry once.
      await this.page.reload();
      await expect(this.productStepReady).toBeVisible();
      await this.selectJenisPembiayaan(jenisPembiayaan);
      await this.selectProduk(produk);
      await this.createButton.click();
      await this.page.waitForURL('**/los/z/Cases/details.php**');
    }
  }
}
