// The model builder: shapes of the effects, interactions, the formula as text (docs/UI_SPECIFICATION.ja.md §66).
import { expect, test } from '@playwright/test';
import { chooseColumns } from './helpers/choose-columns.js';

async function openAnalysis(page, id) {
  const button = page.locator('.analysis-picker-button:visible').first();
  if (!(await button.count())) await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
  const panel = page.locator('.analysis-picker-panel:visible').first();
  await panel.getByRole('searchbox').fill({ regression: 'linear model', glm: 'generalized linear model' }[id]);
  await panel.locator(`[data-section="${id}"]`).first().click();
}
const run = (page) => page.getByRole('button', { name: /Run analysis/ }).click();
const rows = (page) => page.locator('[data-table="coefficients"] tbody tr');
const options = (page) => page.evaluate(() => window.__rStatsStudioTest.project().notebook[0].options);

test('a curve and an interaction are built by choosing, run, and stay when the columns change', async ({ page }) => {
  await page.goto('/');
  await openAnalysis(page, 'regression');
  await chooseColumns(page, 'predictor-variable', ['age', 'group']);
  await page.locator('#regression-formula-open').click();
  const dialog = page.locator('.model-builder');
  await expect(dialog.locator('.model-term')).toHaveCount(2);
  await expect(dialog.locator('.model-example')).toContainText('Age (years)');
  await dialog.locator('.model-add-product').click();
  await expect(dialog.locator('.model-products li')).toHaveCount(1);
  await expect(dialog.locator('.model-add-product')).toHaveCount(0);
  await dialog.locator('.model-term[data-column="age"] select').selectOption('square');
  await expect(dialog.locator('.model-formula')).toContainText('I(`Age (years)`^2)');
  await expect(dialog.locator('.model-sentence')).toContainText('Outcome score is explained by');
  await expect(dialog.locator('.model-result')).toContainText('Coefficients to estimate: 6');
  await dialog.locator('.model-use').click();
  await expect(dialog).toHaveCount(0);
  await expect(page.locator('.formula-by-hand')).toBeVisible();

  await run(page);
  await expect(rows(page)).toHaveCount(6, { timeout: 15000 });
  const built = 'v4 ~ factor(v2) + v3 + I(v3^2) + factor(v2):v3 + factor(v2):I(v3^2)';
  expect((await options(page)).regressionFormula).toBe(built);

  // Another column joins the model, the rest stays; a column that leaves takes its parts with it.
  await chooseColumns(page, 'predictor-variable', ['age', 'group', 'followup']);
  await page.locator('#regression-formula-open').click();
  await expect(dialog.locator('.model-term')).toHaveCount(3);
  await expect(dialog.locator('.model-term[data-column="age"] select')).toHaveValue('square');
  await expect(dialog.locator('.model-products li')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await chooseColumns(page, 'predictor-variable', ['age', 'followup']);
  await page.locator('#regression-formula-open').click();
  await expect(dialog.locator('.model-products li')).toHaveCount(0);
  await expect(dialog.locator('.model-term')).toHaveCount(2);
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  await page.locator('.formula-by-hand button').click();
  await expect(page.locator('.formula-by-hand')).toHaveCount(0);
});

test('a column added in the builder is chosen in the form as well', async ({ page }) => {
  await page.goto('/');
  await openAnalysis(page, 'glm');
  await page.locator('#glm-formula-open').click();
  const dialog = page.locator('.model-builder');
  await dialog.locator('.model-add-column').selectOption({ label: 'Treatment group' });
  await dialog.locator('.model-add .ui-button').click();
  await expect(dialog.locator('.model-term')).toHaveCount(2);
  await dialog.locator('.model-use').click();
  await expect(page.locator('#glm-predictors input[value="group"]')).toBeChecked();
  // Nothing but columns was added: it is the model of the chosen columns.
  await expect(page.locator('.formula-by-hand')).toHaveCount(0);
  await run(page);
  await expect(rows(page)).toHaveCount(3, { timeout: 15000 });
});

test('as text: the names of the columns, buttons that insert them, and what cannot be read', async ({ page }) => {
  await page.goto('/');
  await openAnalysis(page, 'regression');
  await page.locator('#regression-formula-open').click();
  const dialog = page.locator('.model-builder');
  await dialog.locator('.model-ways button').nth(1).click();
  const area = dialog.locator('#regression-formula');
  await expect(area).toHaveValue(/^`Outcome score` ~ /);
  await area.fill('`Outcome score` ~ poly(');
  await expect(dialog.getByRole('alert')).toContainText('not closed');
  await expect(dialog.locator('.model-use')).toBeDisabled();
  await dialog.locator('.model-names button').filter({ hasText: 'Age (years)' }).click();
  await expect(area).toHaveValue('`Outcome score` ~ poly(`Age (years)`');
  await expect(area).toBeFocused();
  await page.keyboard.type(', 2) + Hight');
  await expect(dialog.getByRole('alert')).toContainText('No column has this name: Hight');
  await area.fill('`Outcome score` ~ poly(`Age (years)`, 2)');
  await expect(dialog.getByRole('alert')).toHaveCount(0);
  // It cannot be shown as choices, and opens as text again.
  await expect(dialog.locator('.model-ways button').first()).toBeDisabled();
  await dialog.locator('.model-use').click();
  await expect(page.locator('.formula-by-hand')).toContainText('written directly');
  await run(page);
  await expect(rows(page)).toHaveCount(3, { timeout: 15000 });
  await page.locator('#regression-formula-open').click();
  await expect(area).toHaveValue('`Outcome score` ~ poly(`Age (years)`, 2)');
});

test('with the keyboard alone', async ({ page }) => {
  await page.goto('/');
  await openAnalysis(page, 'regression');
  await chooseColumns(page, 'predictor-variable', ['age', 'group']);
  await page.locator('#regression-formula-open').focus();
  await page.keyboard.press('Enter');
  const dialog = page.locator('.model-builder');
  await expect(dialog.locator('.model-ways button').first()).toBeFocused();
  for (let i = 0; i < 20 && !(await dialog.locator('.model-add-product').evaluate((node) => node === document.activeElement)); i += 1) await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(dialog.locator('.model-products li')).toHaveCount(1);
  for (let i = 0; i < 20 && !(await dialog.locator('.model-use').evaluate((node) => node === document.activeElement)); i += 1) await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(dialog).toHaveCount(0);
  await run(page);
  await expect(rows(page)).toHaveCount(4, { timeout: 15000 });
});
