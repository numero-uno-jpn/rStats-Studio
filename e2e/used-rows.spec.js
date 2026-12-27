import { expect, test } from '@playwright/test';
import { pickColumn } from './helpers/pick-column.js';

// The settings follow the rows the analysis uses, and a chosen value is not replaced by another (docs/UI_SPECIFICATION.ja.md §44).
const rows = Array.from({ length: 48 }, (_, i) => [i + 1, i % 4 === 3 ? 0 : 1 + (i % 2), ['x', 'y', 'w', 'z'][i % 4], ['p', 'q', 'r'][(i * 5 + (i > 20)) % 3], 10 + (i * 7) % 11]);
const CSV = 'time,status,arm,kind,y\n' + rows.map((row) => row.join(',')).join('\n') + '\n';
async function open(page, section) {
  await page.addInitScript(() => localStorage.setItem('rStatsStudioLocale', 'en'));
  await page.goto('/');
  await page.locator('input[data-kind="data"]').first().setInputFiles({ name: 'f.csv', mimeType: 'text/csv', buffer: Buffer.from(CSV) });
  await page.locator('.import-dialog').getByRole('button', { name: /Import/ }).last().click();
  await expect(page.locator('.import-dialog')).toHaveCount(0);
  await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  await page.locator(`.analysis-picker-panel [data-section="${section}"]`).first().click();
}
async function filter(page, text) {
  await page.locator('#analysis-row-filter-input').fill(text);
  await page.locator('#analysis-row-filter-input').press('Enter');
}
const last = (page) => page.evaluate(() => window.__rStatsStudioTest.project().notebook[0]);

test('competing risks: the censoring value stays when the filter leaves none of its rows, and the result says so', async ({ page }) => {
  await open(page, 'cuminc');
  await pickColumn(page, 'cuminc-time-variable', 'time');
  await pickColumn(page, 'cuminc-status-variable', 'status');
  await page.locator('#cuminc-cencode').selectOption('0');
  await filter(page, 'arm != "z"');
  await expect(page.locator('#cuminc-cencode')).toHaveValue('0');
  await page.locator('.run-button').click();
  await expect(page.locator('.result-note[role="note"]')).toContainText('No row used has the censoring value “0”', { timeout: 15000 });
  expect((await last(page)).options.cumincCencode).toBe('0');
});

test('two groups left by the filter bring the settings of two groups', async ({ page }) => {
  await open(page, 'groups');
  await pickColumn(page, 'outcome-variable', 'y');
  await pickColumn(page, 'group-variable', 'arm');
  await page.locator('#compare-by').selectOption('rank');
  await expect(page.locator('#nonparametric-posthoc')).toBeVisible();
  await filter(page, 'arm == "x" | arm == "y"');
  await expect(page.locator('#nonparametric-two-group-test')).toBeVisible();
});

test('supplementary categories are kept by name through a filter', async ({ page }) => {
  await open(page, 'multivariate');
  await page.locator('#multivariate-method').selectOption('ca');
  await pickColumn(page, 'multivariate-ca-rows', 'arm');
  await pickColumn(page, 'multivariate-ca-columns', 'kind');
  await page.locator('#multivariate-ca-dimensions').fill('1');
  const boxes = page.locator('#multivariate-ca-sup-rows-1').locator('xpath=ancestor::div[contains(@class,"index-list")]');
  if (!(await boxes.isVisible())) await page.locator('details.more-options > summary').first().click();
  await boxes.getByLabel('x', { exact: true }).check();
  await filter(page, 'arm != "x"');
  await expect(boxes.locator('input')).toHaveCount(3);
  await expect(boxes.locator('input:checked')).toHaveCount(0);
  await page.locator('.run-button').click();
  await expect(page.locator('.correspondence-analysis-results')).toBeVisible({ timeout: 30000 });
  const record = await last(page);
  expect(record.options.multivariateCaSupRows).toBe('["x"]');
  expect(record.result.fit.rowsup ?? []).toEqual([]);
});

test('linear regression: the base shown for words without an order is the reference of the table', async ({ page }) => {
  await open(page, 'regression');
  await pickColumn(page, 'outcome-variable', 'y');
  const arm = page.locator('.column-list-options label', { hasText: 'arm' }).first();
  await arm.locator('input').check();
  await expect(page.locator('.factor-order .factor-order-base').locator('xpath=..')).toContainText(/^\s*w/);
  await page.locator('.run-button').click();
  await expect(page.locator('[data-table]').first()).toContainText('reference: w', { timeout: 15000 });
});
