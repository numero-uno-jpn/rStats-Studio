import { test, expect } from '@playwright/test';
import { chooseColumns } from './helpers/choose-columns.js';
import { foundAnalysis } from './helpers/found-analysis.js';

// One or two generated analyses per rstats-ui area, run on the default clinical sample data (Group, Age, Score,
// Follow-up, Event, Severity): a check that each kind of binding (column values, formula slots, column matrices,
// typed values, fitted models from a card) reaches rStats.js and shows its format() output. The statistics are
// rStats.js's own tests; tests/generated-forms.test.js calls every binding.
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
async function runAndExpect(page, text) {
  await page.getByRole('button', { name: /Run analysis/ }).click();
  const output = page.locator('.rstats-formatted-output');
  await expect(output.or(page.locator('.error-banner')).first()).toBeAttached({ timeout: 20000 });
  await expect(page.locator('.error-banner')).toHaveCount(0);
  if (text) await expect(output).toContainText(text);
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('tests: kruskalTest (formula slots) and survdiff (column values)', async ({ page }) => {
  await openGenerated(page, 'kruskalTest');
  await chooseVariable(page, 'generated-slot-response', 'score');
  await chooseVariable(page, 'generated-slot-group', 'severity');
  await runAndExpect(page, 'Kruskal-Wallis');
  await openGenerated(page, 'survdiff');
  await chooseVariable(page, 'generated-time', 'followup');
  await chooseVariable(page, 'generated-status', 'event');
  await chooseVariable(page, 'generated-group', 'group');
  await runAndExpect(page, 'Chisq');
});

test('descriptive: fivenum of one column', async ({ page }) => {
  await openGenerated(page, 'fivenum');
  await chooseVariable(page, 'generated-x', 'age');
  await runAndExpect(page, '33');
});

test('regression: rlm (robust regression), then rlmSummary of its card', async ({ page }) => {
  await openGenerated(page, 'rlm');
  await chooseVariable(page, 'generated-slot-response', 'score');
  await chooseColumns(page, 'generated-slot-predictors', ['age']);
  await runAndExpect(page);
  await openGenerated(page, 'rlmSummary');
  await page.locator('#generated-fit').selectOption({ index: 1 });
  await runAndExpect(page, 'Age');
});

test('mixed: lmer with a random intercept', async ({ page }) => {
  await openGenerated(page, 'lmer');
  await chooseVariable(page, 'generated-slot-response', 'score');
  await chooseColumns(page, 'generated-slot-predictors', ['age']);
  await chooseVariable(page, 'generated-slot-group', 'severity');
  await runAndExpect(page, 'Random effects');
});

test('multivariate: kmeans of a column matrix', async ({ page }) => {
  await openGenerated(page, 'kmeans');
  await chooseColumns(page, 'generated-x', ['age', 'score', 'followup']);
  await page.locator('#generated-centersInput').fill('2');
  await page.locator('#generated-centersInput').dispatchEvent('change');
  await runAndExpect(page);
});

test('timeseries: acf of a column; smoothing: loess of y on x', async ({ page }) => {
  await openGenerated(page, 'acf');
  await chooseVariable(page, 'generated-input', 'score');
  await runAndExpect(page);
  await openGenerated(page, 'loess');
  await chooseColumns(page, 'generated-x', ['age']);
  await chooseVariable(page, 'generated-y', 'score');
  await runAndExpect(page);
});

test('distributions: pnorm of typed values', async ({ page }) => {
  await openGenerated(page, 'pnorm');
  await page.locator('#generated-q').fill('1.96');
  await page.locator('#generated-q').dispatchEvent('change');
  await runAndExpect(page, '0.975');
});

test('the whole order of the groups is shown and can be changed (jonckheereTest)', async ({ page }) => {
  await openGenerated(page, 'jonckheereTest');
  await chooseVariable(page, 'generated-x', 'score');
  await chooseVariable(page, 'generated-g', 'severity');
  const order = page.locator('.generated-levels .sortable-item');
  await expect(order.nth(2)).toBeVisible();
  const before = await order.allInnerTexts();
  await order.first().locator('.sortable-handle').focus();
  await page.keyboard.press('Alt+ArrowDown');
  await expect(order.nth(1)).toContainText(before[0].replace(/^\s*1\.\s*/, '').trim());
  await runAndExpect(page, 'Jonckheere');
});
