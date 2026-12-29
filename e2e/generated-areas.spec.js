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
  await expect(order.nth(1)).toContainText(before[0].trim());
  // The numbers are those of the places: they stay while an item is dragged, and only the item moves.
  const rows = page.locator('.generated-levels [data-sortable-index]');
  await expect(rows).toHaveText([/^\s*1\s*Medium\s*$/, /^\s*2\s*Low\s*$/, /^\s*3\s*High\s*$/]);
  const places = () => page.locator('.generated-levels .sortable-number').evaluateAll((all) => all.map((element) => [element.textContent, Math.round(element.getBoundingClientRect().top)]));
  await rows.nth(2).evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const still = await places();
  const [handle, target] = [await order.nth(2).locator('.sortable-handle').boundingBox(), await order.nth(0).boundingBox()];
  await page.mouse.move(handle.x + handle.width / 2, handle.y + handle.height / 2);
  await page.mouse.down();
  await page.mouse.move(handle.x + handle.width / 2, target.y + 4, { steps: 8 });
  expect((await order.nth(2).boundingBox()).y).toBeLessThan(handle.y - 40);
  expect(await places()).toEqual(still);
  await page.mouse.up();
  await expect(rows).toHaveText([/^\s*1\s*High\s*$/, /^\s*2\s*Medium\s*$/, /^\s*3\s*Low\s*$/]);

  // There is one order, that of the column: a toast says so, with a way back, and the form follows the column.
  const columnOrder = () => page.evaluate(() => window.__rStatsStudioTest.project().dataset.variables.find(({ id }) => id === 'severity').levels);
  expect(await columnOrder()).toEqual(['High', 'Medium', 'Low']);
  const toast = page.locator('.app-toast').filter({ hasText: 'saved in the settings of the column' });
  await expect(toast).toHaveCount(1);
  await toast.getByRole('button', { name: 'Undo' }).click();
  await expect(rows).toHaveText([/Medium/, /Low/, /High/]);
  expect(await columnOrder()).toEqual(['Medium', 'Low', 'High']);
  await expect(page.locator('.order-differs')).toHaveCount(0);
  await runAndExpect(page, 'Jonckheere');
});

test('an analysis of earlier work keeps its own order, says so, and can follow the column', async ({ page }) => {
  await openGenerated(page, 'jonckheereTest');
  await chooseVariable(page, 'generated-x', 'score');
  await chooseVariable(page, 'generated-g', 'severity');
  await runAndExpect(page, 'Jonckheere');
  const project = await page.evaluate(() => {
    const old = JSON.parse(JSON.stringify(window.__rStatsStudioTest.project()));
    delete old.manifest;
    delete old.integrity;
    old.notebook[0].options.generatedForms['rs:jonckheereTest'].levels = { severity: ['High', 'Low', 'Medium'] };
    return JSON.stringify(old);
  });
  await page.reload();
  await expect(page.getByRole('status').filter({ hasText: 'Unsaved changes' })).toBeVisible(); // the work is back: only then the file asks
  await page.locator('input.work-menu-file').setInputFiles({ name: 'old.json', mimeType: 'application/json', buffer: Buffer.from(project) });
  await page.locator('.app-dialog').getByRole('button', { name: 'Open', exact: true }).click(); // replaces unsaved work
  await expect(page.locator('#research-notebook .notebook-block')).toHaveCount(1);
  await page.locator('#research-notebook .notebook-block-open').first().click();
  const rows = page.locator('.generated-levels [data-sortable-index]');
  await expect(rows).toHaveText([/High/, /Low/, /Medium/]);
  await expect(page.locator('.order-differs')).toContainText('differs from the settings of the column');
  await page.locator('.order-differs').getByRole('button', { name: 'Use the order of the column' }).click();
  await expect(rows).toHaveText([/Low/, /Medium/, /High/]);
  await expect(page.locator('.order-differs')).toHaveCount(0);
});
