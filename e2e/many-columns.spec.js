import { test, expect } from '@playwright/test';

// A table with 300 columns: chosen in a dialog from the settings, in a list with a search elsewhere.
const N = 300;
const names = Array.from({ length: N }, (_, i) => (i % 10 === 9 ? `group_${i + 1}` : `marker_${i + 1}`));
const CSV = [names.join(',')].concat(Array.from({ length: 24 }, (_, r) => names.map((name, c) => (name.startsWith('group') ? 'AB'[(r + c) % 2] : ((r * 7 + c * 3) % 19) + r / 10 + 0.5)).join(','))).join('\n');

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.locator('input[data-kind="data"]').setInputFiles({ name: 'wide.csv', mimeType: 'text/csv', buffer: Buffer.from(CSV) });
  await page.getByRole('button', { name: 'Import data' }).last().click();
  await expect(page.locator('.data-overview')).toBeVisible({ timeout: 20000 });
});

async function openAnalysis(page, section) {
  await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  const button = page.locator('.analysis-picker-button:visible').first();
  if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
  await page.locator(`[data-section="${section}"]:visible`).first().click();
}

test('the overview shows a page of the columns, in a frame, and finds one by its name', async ({ page }) => {
  const overview = page.locator('.column-overview');
  await expect(overview.locator('.column-overview-cell')).toHaveCount(100);
  await overview.getByRole('button', { name: 'Show the next 100 columns' }).click();
  await expect(overview.locator('.column-overview-cell')).toHaveCount(200);
  await overview.getByRole('searchbox').fill('GROUP 25');
  await expect(overview.locator('.column-overview-cell')).toHaveCount(1); // group_250
});

test('settings: one column and several are chosen in a dialog, and nothing changes before the choice', async ({ page }) => {
  await openAnalysis(page, 'regression');
  const outcome = page.locator('#outcome-variable');
  await outcome.click();
  const dialog = page.locator('.columns-dialog');
  await expect(dialog.getByRole('searchbox')).toBeFocused();
  await dialog.getByRole('searchbox').fill('marker_287');
  await dialog.getByRole('button', { name: /^marker_287/ }).click();
  await expect(dialog).toHaveCount(0);
  await expect(outcome).toContainText('marker_287');
  await expect(outcome).toBeFocused();

  const field = page.locator('#predictor-variable');
  const before = await field.locator('.column-list-count').textContent();
  const open = field.locator('.column-list-choose');
  await open.click();
  await dialog.getByRole('searchbox').fill('marker_11');
  await dialog.getByRole('button', { name: 'Select all matches' }).click();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(field.locator('.column-list-count')).toHaveText(before);

  await open.click();
  await dialog.getByRole('button', { name: 'Clear', exact: true }).click();
  await dialog.getByRole('searchbox').fill('marker_11');
  await dialog.getByRole('button', { name: 'Select all matches' }).click();
  await dialog.getByRole('searchbox').fill('');
  await dialog.getByLabel('Show selected columns only').check();
  const chosen = await dialog.locator('.column-row').count();
  await dialog.getByRole('button', { name: 'Use these columns' }).click();
  await expect(field.locator('.column-list-count')).toHaveText(`Selected: ${chosen}`);
  await expect(open).toBeFocused();
});

test('a wizard keeps to its own dialog: a list with a search', async ({ page }) => {
  await page.locator('.centre-view-switch [data-view="table-one"]:visible').first().click();
  await page.locator('.table-one-wizard-open').click();
  const wizard = page.locator('dialog.table-one-wizard');
  for (let i = 0; i < 4 && !(await wizard.locator('.table-one-wizard-rows').count()); i++) await wizard.getByRole('button', { name: /next|start/i }).first().click();
  const rows = wizard.locator('.table-one-wizard-rows');
  await expect(rows.locator('input[type="checkbox"]')).toHaveCount(100);
  await rows.getByRole('searchbox').fill('group_30');
  await expect(rows.locator('input[type="checkbox"]')).toHaveCount(2);
  // The picker of one column in a dialog: its list has the search, and no second dialog opens.
  await wizard.locator('#table-one-wizard-grouping').click();
  await page.keyboard.type('group_290');
  await page.keyboard.press('Enter');
  await expect(wizard.locator('#table-one-wizard-grouping')).toContainText('group_290');
  await expect(page.locator('.columns-dialog')).toHaveCount(0);
});
