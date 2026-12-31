import { test, expect } from '@playwright/test';

// The propensity score analysis: choosing, matching, weighting, and what is said when it cannot be done.
let errors;
test.beforeEach(async ({ page }) => {
  errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  const button = page.locator('.analysis-picker-button:visible').first();
  if (!(await button.count())) await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
  await page.locator('.analysis-picker-panel:visible').first().locator('[data-section="propensity"]').first().click();
  await page.getByRole('button', { name: 'Load example' }).click();
  await page.locator('[data-preset="propensity-older"]').click();
  await expect(page.locator('.app-toast[data-tone="success"]')).toContainText('and the example settings');
});
test.afterEach(() => { expect(errors).toEqual([]); });

const run = (page) => page.getByRole('button', { name: /Run analysis/ }).click();
const table = (page, id) => page.locator(`.result-figure-table[data-table="${id}"]`);

test('matching: the people, the balance before and after, and the figures', async ({ page }) => {
  await expect(page.locator('#ps-treated-value input:checked')).toHaveValue('treated');
  await run(page);
  await expect(table(page, 'people')).toContainText('5 of the 69 people in “treated” found no partner');
  await expect(table(page, 'balance').locator('tbody tr')).toHaveCount(5);
  await expect(table(page, 'balance')).toContainText('* 0.379');
  await expect(table(page, 'weights')).toHaveCount(0);
  await expect(page.locator('.rstats-output summary')).toBeVisible();
  await expect(page.getByText('Balance of the covariates', { exact: true }).first()).toBeVisible();
});

test('weighting: its own fields, the summary of the weights, and a combination that does not exist', async ({ page }) => {
  await page.locator('#ps-method').selectOption('weight');
  await expect(page.locator('#ps-caliper')).toHaveCount(0);
  await page.locator('#ps-stabilize').check();
  await run(page);
  await expect(table(page, 'weights').locator('tbody tr')).toHaveCount(2);
  await expect(table(page, 'weights')).toContainText('Stabilized weights');
  await page.locator('#ps-weight-method').selectOption('ebal');
  await expect(page.locator('#ps-stabilize')).toHaveCount(0);
  await page.locator('#ps-weight-estimand').selectOption('ATO');
  await expect(page.locator('.field-warning')).toContainText('ATO');
});

test('a caliper that nobody meets is explained', async ({ page }) => {
  await page.locator('#ps-caliper').fill('0.0000000001');
  await run(page);
  await expect(page.getByText('Nobody found enough partners within the largest distance.').first()).toBeVisible();
});

test('an outcome is added once the groups are alike, and a covariate is not offered for it', async ({ page }) => {
  await run(page);
  await expect(table(page, 'people')).toBeVisible();
  await expect(table(page, 'outcome')).toHaveCount(0);
  await page.locator('#ps-outcome-type').selectOption('continuous');
  await page.locator('#ps-outcome').click();
  const names = page.locator('#ps-outcome-listbox').getByRole('option');
  await expect(names.filter({ hasText: 'logit_score' })).toHaveCount(1);
  await expect(names.filter({ hasText: 'systolic' })).toHaveCount(0);
  await names.filter({ hasText: 'logit_score' }).click();
  await run(page);
  await expect(table(page, 'outcome').locator('tbody tr')).toHaveCount(2);
  await expect(table(page, 'outcome')).toContainText('Mean difference');
});

test('a yes/no outcome is compared in three measures, and the weights have a figure', async ({ page }) => {
  await page.locator('#ps-covariates .column-list-options li').filter({ hasText: 'sex' }).getByRole('checkbox').uncheck();
  await page.locator('#ps-method').selectOption('weight');
  await page.locator('#ps-outcome-type').selectOption('binary');
  await page.locator('#ps-binary').click();
  await page.locator('#ps-binary-listbox').getByRole('option').filter({ hasText: 'sex' }).click();
  await page.locator('#ps-binary-event input').first().check();
  await run(page);
  const outcome = table(page, 'outcome');
  for (const measure of ['Risk difference', 'Risk ratio', 'Odds ratio']) await expect(outcome.locator('tbody th').filter({ hasText: measure })).toHaveCount(1);
  await expect(outcome.locator('tbody tr')).toHaveCount(9);
  await page.getByRole('button', { name: 'Weights', exact: true }).or(page.getByRole('tab', { name: 'Weights', exact: true })).first().click();
  await expect(page.getByText('counts as many people')).toBeVisible();
});

test('an added term shows in the balance, goes with its covariate, and comes back with its record', async ({ page }) => {
  const added = page.locator('.more-options').filter({ has: page.locator('#ps-terms, .terms-list') });
  await added.locator('summary').click();
  await page.locator('.terms-list label').filter({ hasText: 'age²' }).getByRole('checkbox').check();
  await page.locator('.terms-list label').filter({ hasText: 'age × sex' }).getByRole('checkbox').check();
  await run(page);
  await expect(table(page, 'balance').locator('tbody th').filter({ hasText: 'age²' })).toHaveCount(1);
  await expect(table(page, 'balance').locator('tbody tr')).toHaveCount(7);
  await page.locator('#ps-covariates .column-list-options li').filter({ hasText: 'sex' }).getByRole('checkbox').uncheck();
  await expect(page.locator('.terms-list label').filter({ hasText: 'age × sex' })).toHaveCount(0);
  await run(page);
  await expect(table(page, 'balance').locator('tbody tr')).toHaveCount(5);
});

test('survival: the medians and the curves before and after', async ({ page }) => {
  await page.getByRole('button', { name: 'Load example' }).click();
  await page.locator('[data-preset="propensity-survival"]').click();
  await page.locator('.app-dialog button').last().click();
  await expect(page.locator('#ps-outcome-type')).toHaveValue('survival');
  await run(page);
  await expect(table(page, 'survival').locator('tbody tr')).toHaveCount(6);
  for (const name of ['Survival, before', 'Survival, after']) {
    await page.getByRole('button', { name, exact: true }).click();
    await expect(page.locator('.result-figures svg').first()).toBeVisible();
  }
  // After matching the curves have bands too, and the medians their limits.
  await page.locator('#ps-method').selectOption('match');
  await run(page);
  await expect(table(page, 'survival')).toContainText('dependence within matched sets');
  await expect(table(page, 'survival').locator('tbody tr').nth(4)).toContainText('[');
  await page.getByRole('button', { name: 'Survival, after', exact: true }).click();
  await expect(page.locator('.result-figures')).not.toContainText('No confidence bands');
  await expect(page.locator('.result-figures svg [aria-label="area"] path').first()).toBeAttached();
});

test('the matched people become columns, and another analysis uses only them', async ({ page }) => {
  await run(page);
  await page.getByRole('button', { name: 'Add to the data as columns…' }).click();
  const dialog = page.locator('.result-columns-dialog');
  await expect(dialog.getByRole('checkbox', { checked: true })).toHaveCount(4);
  await dialog.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect(page.locator('.app-toast').filter({ hasText: 'matched_psm' })).toBeVisible();
  await expect(page.locator('.card-status-band')).toHaveCount(0);
  await page.locator('.analysis-picker-button:visible').first().click();
  await page.locator('.analysis-picker-panel:visible').first().locator('[data-section="descriptives"]').first().click();
  await page.locator('.analysis-rows summary').click();
  await page.locator('#analysis-rows-input').fill('matched_psm == 1');
  await expect(page.locator('.analysis-rows summary')).toContainText('128 of 240 rows');
  await run(page);
  await expect(page.locator('.analysis-rows-used')).toContainText('128 / 240');
});
