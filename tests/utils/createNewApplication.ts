import { type Page } from '@playwright/test';
import { NewApplicationPage, type KtpOverride } from '../pages/NewApplicationPage';

export interface NewApplicationData extends KtpOverride {
  jenisKredit: string;
  jenisNasabah: string;
  jenisPembiayaan: string;
  produk: string;
}

export async function createNewApplication(page: Page, data: NewApplicationData, ktpFilePath: string) {
  const newApplicationPage = new NewApplicationPage(page);

  // "Integrasi dengan ICR tidak berhasil, silakan unggah kembali atau input secara manual"
  // resets the whole in-progress application draft, not just the ICR upload step - clicking
  // Reset and redoing the wizard from Jenis Kredit onward is how to recover, rather than
  // retrying the upload alone on what's now a stale step.
  const maxAttempts = 3;
  for (let attempt = 1; ; attempt++) {
    await newApplicationPage.goto();
    await newApplicationPage.selectJenisKredit(data.jenisKredit);
    await newApplicationPage.selectJenisNasabah(data.jenisNasabah);
    await newApplicationPage.saveNewApplicationType();

    if ((await newApplicationPage.uploadKtp(ktpFilePath)) === 'success') break;
    if (attempt >= maxAttempts) {
      throw new Error(`ICR upload failed on ${ktpFilePath} after ${maxAttempts} attempts.`);
    }
    await newApplicationPage.icrResetButton.click();
  }

  await newApplicationPage.fillDataPemohon(data);
  await newApplicationPage.saveDataPemohon();

  await newApplicationPage.selectJenisPembiayaan(data.jenisPembiayaan);
  await newApplicationPage.selectProduk(data.produk);
  await newApplicationPage.createApplication(data.jenisPembiayaan, data.produk);

  return newApplicationPage;
}
