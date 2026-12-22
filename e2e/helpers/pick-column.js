import { expect } from '@playwright/test';

// A column by its name in a picker of one column (components/AnalysisVariablePicker.vue).
export async function pickColumn(page, id, name) {
  await page.locator('#' + id).click();
  const list = page.locator('#' + id + '-listbox');
  await list.getByRole('option').filter({ has: page.getByText(name, { exact: true }) }).first().click();
  await expect(list).toBeHidden();
}
