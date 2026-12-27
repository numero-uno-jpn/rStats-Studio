import { test, expect } from '@playwright/test';
import { chooseColumns } from './helpers/choose-columns.js';
import { foundAnalysis } from './helpers/found-analysis.js';

// Generated forms (src/generated/): the sample bindings tTest, coxph, lm and emmeans on the default
// clinical sample data. SHOT_DIR (optional) saves a screenshot of each form for review.
async function openGenerated(page, fn) {
  // The analysis picker shows in the "Analysis" view: switch to it first.
  if (!(await page.locator('.analysis-picker-button:visible').count())) await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  const button = page.locator('.analysis-picker-button:visible').first();
  if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
  const panel = page.locator('.analysis-picker-panel:visible').first();
  await panel.getByRole('searchbox').fill(fn);
  await (await foundAnalysis(panel, `rs:${fn}`)).click();
  await expect(page.locator(`.generated-form[data-function="${fn}"] .form-field`).first()).toBeVisible();
}
async function chooseVariable(page, id, value) {
  await page.locator('#' + id).click();
  const list = page.locator('#' + id + '-listbox');
  await expect(list).toBeVisible();
  await list.locator('[role="option"][data-value="' + value + '"]').click();
  await expect(list).toBeHidden();
}
async function run(page) {
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.rstats-formatted-output')).toBeAttached({ timeout: 15000 });
}
async function shot(page, name) {
  if (!process.env.SHOT_DIR) return;
  await page.setViewportSize({ width: 1400, height: 2600 });
  await page.locator('.options-card').screenshot({ path: `${process.env.SHOT_DIR}/${name}.png` });
}

test('tTest: two groups from the outcome and group columns, then the paired form', async ({ page }) => {
  await page.goto('/');
  await openGenerated(page, 'tTest');
  await expect(page.locator('.options-card h2')).toHaveText('t-test (all options)');
  await chooseVariable(page, 'generated-slot-response', 'score');
  await chooseVariable(page, 'generated-slot-group', 'group');
  await expect(page.locator('.generated-formula-preview')).toHaveText('Score ~ Group');
  await expect(page.locator('#generated-levels-group')).toHaveValue('Control');
  await shot(page, 'tTest-two-groups');
  await run(page);
  await expect(page.locator('.rstats-formatted-output')).toContainText('Welch Two Sample t-test');
  await expect(page.locator('.rstats-formatted-output')).toContainText('n = 24 (none left out)');

  await page.locator('#generated-overload').selectOption('sig-01');
  await chooseVariable(page, 'generated-x', 'score');
  await chooseVariable(page, 'generated-y', 'age');
  await page.locator('.generated-options summary').click();
  await page.locator('#generated-options-paired').check();
  await shot(page, 'tTest-paired');
  await run(page);
  await expect(page.locator('.rstats-formatted-output')).toContainText('Paired t-test');
});

test('coxph: Surv(time, event) ~ covariates from the slots, with the event value', async ({ page }) => {
  await page.goto('/');
  await openGenerated(page, 'coxph');
  await chooseVariable(page, 'generated-slot-time', 'followup');
  await chooseVariable(page, 'generated-slot-event', 'event');
  await chooseColumns(page, 'generated-slot-covariates', ['age', 'group']);
  await expect(page.locator('.model-text textarea')).toHaveValue('Surv(`Follow-up (months)`, `Event indicator (1 = event, 0 = censored)`) ~ `Treatment group` + `Age (years)`');
  await expect(page.locator('#generated-levels-event')).toHaveValue('1');
  await page.locator('.generated-options > summary').click();
  await expect(page.locator('#generated-options-ties')).toHaveValue('efron');
  await expect(page.locator('#generated-options-confLevel')).toHaveValue('0.95');
  await shot(page, 'coxph');
  await run(page);
  await expect(page.locator('.rstats-formatted-output')).toContainText('exp(coef)');
  await expect(page.locator('.notebook-block-list')).toContainText('Cox proportional hazards model');
});

test('emmeans: means of an lm card from the Notebook', async ({ page }) => {
  await page.goto('/');
  await openGenerated(page, 'emmeans');
  // Without a fitted model: the analyses that make one, by name, and one click away.
  await expect(page.locator('.generated-missing')).toHaveText('Still to fill in: Fitted model, Means variables');
  await page.locator('.generated-makers').getByRole('button', { name: 'Regression', exact: true }).click();
  await expect(page.locator('.options-card h2')).toHaveText('Regression');
  await openGenerated(page, 'lm');
  await expect(page.locator('.generated-form[data-function="lm"]')).toBeVisible();
  await chooseVariable(page, 'generated-slot-response', 'score');
  await chooseColumns(page, 'generated-slot-predictors', ['group', 'age']);
  await run(page);
  await openGenerated(page, 'emmeans');
  const model = page.locator('#generated-object');
  await model.selectOption({ index: 1 });
  await chooseColumns(page, 'generated-specs', ['group']);
  await shot(page, 'emmeans');
  await run(page);
  await expect(page.locator('.rstats-formatted-output')).toContainText('emmean');
  await expect(page.locator('.rstats-formatted-output')).toContainText('Treatment');
});

test('power of a t test: every field in sight, choices to choose from, an effect size in words or as a number', async ({ page }) => {
  await page.goto('/');
  await openGenerated(page, 'pwrTTest');
  await expect(page.locator('#generated-options-type')).toHaveValue('two.sample');
  await page.locator('#generated-options-type').selectOption('paired');
  await page.locator('#generated-options-power').fill('0.8');
  const effect = page.locator('[data-path="options.d"]');
  await effect.getByRole('button', { name: 'Medium' }).click();
  await expect(effect.getByRole('button', { name: 'Medium' })).toHaveAttribute('aria-pressed', 'true');
  await run(page);
  await expect(page.locator('.rstats-formatted-output')).toContainText(/d\s+0\.5/);
  await page.locator('#generated-options-d').fill('0.4');
  await page.keyboard.press('Tab');
  await expect(effect.getByRole('button', { name: 'Medium' })).toHaveAttribute('aria-pressed', 'false');
  await run(page);
  await expect(page.locator('.rstats-formatted-output')).toContainText(/d\s+0\.4/);
});

test('a list of numbers: typed, or taken from a column', async ({ page }) => {
  await page.goto('/');
  await openGenerated(page, 'pnorm');
  await expect(page.locator('.generated-missing')).toBeVisible();
  const field = page.locator('.generated-form [data-path]').filter({ has: page.locator('.generated-ways') }).first();
  await field.getByRole('button', { name: 'From a column' }).click();
  await field.locator('[aria-haspopup="listbox"]').click();
  await page.locator('[role="option"][data-value="score"]:visible').click();
  await expect(page.locator('.generated-missing')).toHaveCount(0);
  await run(page);
  await field.getByRole('button', { name: 'Type the numbers' }).click();
  await field.locator('input[type="text"]').fill('0, 1.96');
  await run(page);
  await expect(page.locator('.rstats-formatted-output')).toContainText('0.975');
});

test('sample size: what to find is chosen, the rest is asked for, and the other way round', async ({ page }) => {
  await page.goto('/');
  await openGenerated(page, 'pwrTTest');
  const form = page.locator('.generated-form');
  const solve = form.getByLabel('What to find');
  await expect(solve).toHaveValue('options.n');
  await expect(page.locator('#generated-options-n')).toHaveCount(0);
  await form.getByRole('button', { name: 'Medium' }).click();
  await page.locator('#generated-options-power').fill('0.8');
  await run(page);
  await expect(page.locator('.rstats-formatted-output')).toContainText('63.77');
  // The power of 30 per group: the power is no longer asked for, and its value is not passed.
  await solve.selectOption('options.power');
  await expect(page.locator('#generated-options-power')).toHaveCount(0);
  await page.locator('#generated-options-n').fill('30');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.rstats-formatted-output').filter({ hasText: '0.4779' })).toBeAttached({ timeout: 15000 });
});

test('partial correlation: the two columns are chosen by name among the columns of the calculation', async ({ page }) => {
  await page.goto('/');
  await openGenerated(page, 'partialR');
  const form = page.locator('.generated-form');
  for (const name of ['Age', 'Score', 'Follow-up']) await form.getByRole('checkbox', { name: new RegExp(name) }).first().check();
  await chooseVariable(page, 'generated-i', 'score');
  await page.locator('#generated-j').click();
  await expect(page.locator('#generated-j-listbox [role="option"][data-value]:not([data-value=""])')).toHaveCount(3);
  await page.locator('#generated-j-listbox [role="option"][data-value="age"]').click();
  await run(page);
});

test('typed values: the result says that no data are used; the empirical distribution is a table', async ({ page }) => {
  await page.goto('/');
  await openGenerated(page, 'pnorm');
  await page.locator('.analysis-preset-button').click();
  await page.locator('.analysis-preset-item').first().click();
  await expect(page.locator('.app-toast')).toBeVisible();
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.results-card .results-actions')).toBeVisible();
  await expect(page.locator('.analysis-report-input-panel')).toContainText('No data are used.');
  await expect(page.locator('.analysis-report-input-panel')).not.toContainText('Variables');
  await openGenerated(page, 'ecdf');
  await page.locator('#generated-x').click();
  await page.locator('#generated-x-listbox [role="option"]').filter({ hasText: 'Age' }).click();
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.rstats-formatted-output')).toContainText('F(x)');
  await expect(page.locator('.rstats-formatted-output')).not.toContainText('=>');
});
