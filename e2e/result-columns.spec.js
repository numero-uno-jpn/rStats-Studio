import { test, expect } from '@playwright/test';
import { pickColumn } from './helpers/pick-column.js';

// Results given back to the data as columns (src/analyses/result-columns.js), and used by the next analysis.
let errors;
test.beforeEach(async ({ page }) => {
  errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/rStats-Studio/');
});
test.afterEach(() => { expect(errors).toEqual([]); });

const header = (page, name) => page.locator('.worksheet-host thead tr:first-child td[data-x]').filter({ hasText: name });
async function column(page, name) {
  const x = await header(page, name).getAttribute('data-x');
  return page.locator(`.worksheet-host tbody td[data-x="${x}"]`);
}
async function selectAnalysis(page, section) {
  if (!(await page.locator('.analysis-picker-button:visible').count())) await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  const button = page.locator('.analysis-picker-button:visible').first();
  if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
  await page.locator('.analysis-picker-panel:visible').first().locator('[data-section="' + section + '"]').click();
}
const run = (page) => page.getByRole('button', { name: /Run analysis/ }).click();
const openDialog = async (page) => {
  await page.getByRole('button', { name: 'Add to the data as columns…' }).click();
  const dialog = page.locator('.result-columns-dialog');
  await expect(dialog).toBeVisible();
  return dialog;
};
async function clusters(page) {
  await selectAnalysis(page, 'multivariate');
  await page.locator('#multivariate-method').selectOption('kmeans');
  await page.locator('#multivariate-kmeans-centers').fill('3');
  await page.locator('#multivariate-seed').fill('1');
  await run(page);
}

test('clusters become a column that the next analysis compares; Undo takes it out', async ({ page }) => {
  await clusters(page);
  const dialog = await openDialog(page);
  const name = dialog.getByLabel('Column name');
  await expect(name).toHaveValue('cluster_kmeans');
  await name.fill('Age');
  await dialog.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(dialog.getByRole('alert')).toBeVisible();
  await name.fill('cluster_kmeans');
  await dialog.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect(page.locator('.app-toast')).toContainText('cluster_kmeans');
  // The sheet moves to the new column.
  await expect(header(page, 'cluster_kmeans')).toBeInViewport();
  await expect(await column(page, 'cluster_kmeans')).toHaveText(Array(24).fill(/^[123]$/));
  await expect(page.locator('.card-status-band')).toHaveCount(0);
  // Not typed into.
  const cell = (await column(page, 'cluster_kmeans')).first();
  const before = await cell.textContent();
  await cell.click();
  await page.keyboard.type('9');
  await page.keyboard.press('Enter');
  await expect(cell).toHaveText(before);

  await selectAnalysis(page, 'anova');
  await pickColumn(page, 'group-variable', 'cluster_kmeans');
  await run(page);
  await expect(page.locator('#research-notebook .notebook-latest')).toHaveCount(2);
  await page.locator('body').click({ position: { x: 5, y: 5 } });
  await page.keyboard.press('Control+z');
  await expect(header(page, 'cluster_kmeans')).toHaveCount(0);
});

test('calculated again after the data changed: the column says so and is updated when asked', async ({ page }) => {
  await selectAnalysis(page, 'multivariate');
  await run(page);
  const dialog = await openDialog(page);
  await expect(dialog.getByRole('checkbox', { checked: true })).toHaveCount(2);
  await dialog.getByRole('button', { name: 'Add', exact: true }).click();
  const scores = await column(page, 'PC1_pca');
  const first = await scores.first().textContent();

  await (await column(page, 'Age')).first().click();
  await page.keyboard.type('70');
  await page.keyboard.press('Enter');
  await expect(page.locator('.card-status-band')).toHaveAttribute('data-state', 'stale');
  await expect(page.locator('.result-columns-open')).toContainText('Run the analysis again');
  await expect(page.locator('.result-columns-open button')).toHaveCount(0);
  const details = async () => {
    await header(page, 'PC1_pca').click({ button: 'right' });
    await page.locator('.jcontextmenu').getByText('Column details…', { exact: true }).click({ timeout: 5000 });
    return page.locator('.variable-inspector-origin');
  };
  let origin = await details();
  await expect(origin.locator('[data-state="old"]')).toBeVisible();
  await origin.getByRole('button', { name: 'Open the record' }).click();
  await page.locator('.card-status-band').getByRole('button', { name: 'Rerun this block' }).click();
  await expect(page.locator('.card-status-band')).toHaveCount(0);
  await expect(scores.first()).toHaveText(first);
  // Said in the header of the sheet as well.
  const mark = header(page, 'PC1_pca').locator('.worksheet-header-derived');
  await expect(mark).toHaveAttribute('aria-label', /Differs from the original result/);
  origin = await details();
  await expect(origin.locator('[data-state="differs"]')).toBeVisible();
  await origin.getByRole('button', { name: 'Update the column' }).click();
  await expect(origin.locator('[data-state="same"]')).toBeVisible();
  await expect(scores.first()).not.toHaveText(first);
  await expect(mark).not.toHaveClass(/is-differing/);
});

test('rows marked as outliers are left out of one analysis only', async ({ page }) => {
  await (await column(page, 'Age')).first().click();
  await page.keyboard.type('900');
  await page.keyboard.press('Enter');
  await selectAnalysis(page, 'descriptives');
  await pickColumn(page, 'analysis-variable', 'Age');
  await run(page);
  const dialog = await openDialog(page);
  await dialog.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect((await column(page, 'outlier_grubbs')).first()).toHaveText('1');

  const rows = page.locator('.analysis-rows');
  await expect(rows.locator('summary')).toContainText('No condition');
  await rows.locator('summary').click();
  const condition = page.locator('#analysis-rows-input');
  await condition.fill('outlier_grubbs = 0');
  await expect(condition).toHaveAttribute('aria-invalid', 'true');
  await expect(rows.locator('summary')).toContainText('Check the condition');
  await run(page);
  await expect(page.locator('#main-content')).toContainText('The condition in “Rows used in this analysis” cannot be read');
  await condition.fill('');
  await rows.locator('.row-filter-chip', { hasText: 'outlier_grubbs' }).click();
  await expect(condition).toBeFocused();
  await page.keyboard.type(' == 0');
  await expect(condition).toHaveValue('outlier_grubbs == 0');
  await expect(rows.locator('summary')).toContainText('23 of 24 rows');
  await run(page);
  await expect(page.locator('.analysis-rows-used')).toContainText('23 / 24');
  await expect(page.locator('.analysis-row-filter')).toContainText('outlier_grubbs == 0');

  // Another analysis has all rows, and the condition is still there on coming back.
  await selectAnalysis(page, 'anova');
  await expect(rows.locator('summary')).toContainText('No condition');
  await run(page);
  await expect(page.locator('.analysis-rows-used')).toContainText('24 / 24');
  await selectAnalysis(page, 'descriptives');
  await expect(rows.locator('summary')).toContainText('23 of 24 rows');
  // The first card had none.
  await page.locator('#research-notebook .notebook-latest').last().click();
  await expect(rows.locator('summary')).toContainText('No condition');
});

test('residuals and Cook’s distances of a regression become columns; a row can then be left out of it', async ({ page }) => {
  await selectAnalysis(page, 'regression');
  await run(page);
  const dialog = await openDialog(page);
  await expect(dialog.getByRole('checkbox')).toHaveCount(5);
  await expect(dialog.getByRole('checkbox', { checked: true })).toHaveCount(2);
  await dialog.getByRole('checkbox', { name: 'Cook’s distance' }).check();
  await dialog.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(dialog).toBeHidden();
  for (const name of ['fitted_lm', 'resid_lm', 'cooks_lm']) await expect((await column(page, name)).first()).toHaveText(/^-?\d/);

  const largest = Math.max(...(await (await column(page, 'cooks_lm')).allTextContents()).map(Number));
  const rows = page.locator('.analysis-rows');
  await rows.locator('summary').click();
  await page.locator('#analysis-rows-input').fill(`cooks_lm < ${largest * 0.999}`);
  await expect(rows.locator('summary')).toContainText('23 of 24 rows');
  await run(page);
  await expect(page.locator('.analysis-rows-used')).toContainText('23 / 24');
});
