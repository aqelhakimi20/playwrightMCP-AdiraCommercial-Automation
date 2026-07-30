import { type Page } from '@playwright/test';
import { PrescreeningPage, type SpouseData } from '../pages/PrescreeningPage';

export interface PrescreeningData {
  pisahHarta: 'Ya' | 'Tidak';
  spouse: SpouseData;
}

export async function completePrescreening(page: Page, data: PrescreeningData, spouseKtpFilePath: string) {
  const prescreeningPage = new PrescreeningPage(page);

  await prescreeningPage.completeCustomerInfo(data.pisahHarta);
  await prescreeningPage.addSpouseWithKtp(spouseKtpFilePath);
  await prescreeningPage.completeSpouseInfo(data.spouse);

  return prescreeningPage;
}
