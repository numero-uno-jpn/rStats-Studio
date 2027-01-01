import { expect, test } from '@playwright/test';
import { chooseColumns } from './helpers/choose-columns.js';
import { pickColumn } from './helpers/pick-column.js';
import { foundAnalysis } from './helpers/found-analysis.js';
import { openModelMore } from './helpers/write-formula.js';

// The fields that take the result of another analysis (generated/GeneratedControl.vue), in each state of the log.
async function openGenerated(page, fn) {
  if (!(await page.locator('.analysis-picker-button:visible').count())) await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  const button = page.locator('.analysis-picker-button:visible').first();
  if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
  const panel = page.locator('.analysis-picker-panel:visible').first();
  await panel.getByRole('searchbox').fill(fn);
  await (await foundAnalysis(panel, `rs:${fn}`)).click();
  await expect(page.locator(`.generated-form[data-function="${fn}"]`)).toBeVisible();
}
async function run(page) {
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.results-card .rstats-formatted-output').first()).not.toBeEmpty({ timeout: 20000 });
}
async function linearModel(page) {
  await openGenerated(page, 'lm');
  await pickColumn(page, 'generated-slot-response', 'Outcome score');
  await chooseColumns(page, 'generated-slot-predictors', ['group']);
  await run(page);
}
const deleteCard = async (page) => {
  await page.locator('#research-notebook .notebook-block').first().hover();
  await page.locator('#research-notebook').getByRole('button', { name: /^Delete/ }).first().click();
};
const field = (page, path) => page.locator(`[data-path="${path}"]`);

test('no list without choices: how to get a result, in the words that fit the log', async ({ page }) => {
  await page.goto('/');
  await openGenerated(page, 'emmeans');
  await expect(field(page, 'object')).toContainText('Run one of these first; its result can then be chosen here.');
  await expect(field(page, 'object').locator('select')).toHaveCount(0);
  await expect(field(page, 'object')).not.toContainText('none in the log');
  // A result of another kind is in the log: it says why it is not offered.
  await openGenerated(page, 'shapiroTest');
  await pickColumn(page, 'generated-x', 'Outcome score');
  await run(page);
  await openGenerated(page, 'emmeans');
  await expect(field(page, 'object')).toContainText('none in the log can be used here');
  // One that fits: the list is there, with the result in it.
  await linearModel(page);
  await openGenerated(page, 'emmeans');
  await expect(field(page, 'object').locator('option')).toHaveCount(2);
  await expect(field(page, 'object').locator('.generated-makers')).toHaveCount(0);
});

test('a chosen result that was deleted stays in sight and can be taken back; undoing the deletion offers it again', async ({ page }) => {
  await page.goto('/');
  await linearModel(page);
  await openGenerated(page, 'emmeans');
  const select = page.locator('#generated-object');
  await select.selectOption({ index: 1 });
  await expect(page.locator('.generated-missing')).toHaveText('Still to fill in: Means variables');
  await deleteCard(page);
  await expect(select.locator('option:checked')).toHaveText('The result chosen before is no longer in the log');
  await expect(page.locator('.generated-missing')).toHaveText('Still to fill in: Fitted model, Means variables');
  await expect(field(page, 'object').locator('.generated-makers')).toBeVisible();
  await page.locator('.app-toast').getByRole('button', { name: 'Undo' }).click();
  // Undoing opens the card that came back, with the settings of its time: the result is offered again.
  await openGenerated(page, 'emmeans');
  await select.selectOption({ label: 'Linear model' });
  await expect(page.locator('.generated-missing')).toHaveText('Still to fill in: Means variables');
  await deleteCard(page);
  await select.selectOption('');
  await expect(select).toHaveCount(0);
  await expect(field(page, 'object')).toContainText('Run one of these first');
});

test('a field that may be left out says so; a column of a list waits for the list', async ({ page }) => {
  await page.goto('/');
  await openGenerated(page, 'balTab');
  await page.locator('.generated-options > summary').first().click();
  await expect(field(page, 'options.match')).toContainText('Can be left out.');
  await openGenerated(page, 'partialR');
  await expect(field(page, 'i')).toContainText('First choose the columns in');
  await expect(field(page, 'i').getByRole('combobox')).toHaveCount(0);
  await chooseColumns(page, 'generated-x', ['age', 'score']);
  await pickColumn(page, 'generated-i', 'Outcome score');
});

test('the analysis named in the field leaves a result that can be chosen (trend of a decomposition)', async ({ page }) => {
  await page.goto('/');
  await openGenerated(page, 'trendcycle');
  await field(page, 'dec').locator('.generated-makers button').first().click();
  await page.getByRole('button', { name: 'Load example' }).click();
  await page.getByRole('menu', { name: 'Examples for this analysis' }).getByRole('menuitem').first().click();
  await expect(page.locator('.app-toast[data-tone="success"]')).toBeVisible();
  await run(page);
  await openGenerated(page, 'trendcycle');
  await page.locator('#generated-dec').selectOption({ index: 1 });
  await run(page);
});

test('a message does not cover the button that runs the analysis', async ({ page }) => {
  await page.goto('/');
  await openGenerated(page, 'pwrTTest');
  await page.getByRole('button', { name: 'Load example' }).click();
  await page.getByRole('menu', { name: 'Examples for this analysis' }).getByRole('menuitem').first().click();
  const toast = page.locator('.app-toast');
  await expect(toast).toBeVisible();
  const button = page.locator('.options-card .run-button');
  // At the lower edge of the window, where the messages used to be.
  await button.evaluate((element) => element.scrollIntoView({ block: 'end' }));
  const [a, b] = [await toast.boundingBox(), await button.boundingBox()];
  expect(a.y + a.height).toBeLessThan(b.y);
  await button.click();
  await expect(page.locator('.results-card .rstats-formatted-output').first()).not.toBeEmpty({ timeout: 20000 });
});

test('means over a factor of an interaction: the warning stands with them and with their comparisons', async ({ page }) => {
  await page.goto('/');
  await openGenerated(page, 'lm');
  await pickColumn(page, 'generated-slot-response', 'Outcome score');
  await chooseColumns(page, 'generated-slot-predictors', ['group', 'severity']);
  await openModelMore(page);
  await page.locator('.model-add-product').click();
  await page.locator('.model-part .part-take').click();
  await run(page);
  await openGenerated(page, 'emmeans');
  await page.locator('#generated-object').selectOption({ index: 1 });
  await chooseColumns(page, 'generated-specs', ['group']);
  await run(page);
  const warning = page.locator('.result-note', { hasText: 'These results average over a factor that is part of an interaction.' });
  await expect(warning).toHaveCount(1);
  await openGenerated(page, 'pairs');
  await page.locator('#generated-grid').selectOption({ index: 1 });
  await run(page);
  await expect(page.locator('#research-notebook .notebook-block')).toHaveCount(3);
  await expect(warning).toHaveCount(1);
});
