import { expect, test } from '@playwright/test';
import { foundAnalysis } from './helpers/found-analysis.js';
import { pickColumn } from './helpers/pick-column.js';

// The confidence level where the tables had a fixed 95 % interval (docs/UI_SPECIFICATION.ja.md §92).
const rows = Array.from({ length: 30 }, (_, i) => [10 + (i % 3) * 3 + ((i * 7) % 5), 5 + ((i * 11) % 13), ['control', 'drug A', 'drug B'][i % 3]]);
const CSV = 'before,dose,arm\n' + rows.map((row) => row.join(',')).join('\n') + '\n';

async function open(page, section, words, locale = 'en') {
  await page.addInitScript((value) => localStorage.setItem('rStatsStudioLocale', value), locale);
  await page.goto('/');
  await page.locator('input[data-kind="data"]').first().setInputFiles({ name: 'f.csv', mimeType: 'text/csv', buffer: Buffer.from(CSV) });
  await page.locator('.import-dialog').locator('button').last().click();
  await expect(page.locator('.import-dialog')).toHaveCount(0);
  await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  const panel = page.locator('.analysis-picker-panel:visible').first();
  await panel.getByRole('searchbox').fill(words);
  await (await foundAnalysis(panel, section)).click();
}
const usual = (page, id, name) => page.locator('.number-field', { has: page.locator('#' + id) }).getByRole('button', { name });
const run = async (page, table) => { await page.locator('.run-button').click(); await expect(page.locator(`[data-table="${table}"]`)).toBeVisible({ timeout: 15000 }); };
const shot = (page, name) => (process.env.SHOT_DIR ? page.screenshot({ path: `${process.env.SHOT_DIR}/${name}.png`, fullPage: true }) : null);

test('three groups: the effects, the pairs and the trend have intervals of the level chosen', async ({ page }) => {
  await open(page, 'groups', 'anova');
  await pickColumn(page, 'outcome-variable', 'before');
  await pickColumn(page, 'group-variable', 'arm');
  await expect(page.locator('#ttest-confidence')).toHaveValue('0.95');
  await usual(page, 'ttest-confidence', '90%').click();
  await page.locator('details', { has: page.locator('#anova-variance') }).locator('summary').click();
  await page.locator('#anova-variance').selectOption({ index: 1 });
  await page.locator('#anova-posthoc').selectOption('tukey');
  await run(page, 'pairs');
  for (const id of ['effects', 'pairs']) {
    await expect(page.locator(`[data-table="${id}"]`)).toContainText('90% CI');
    await expect(page.locator(`[data-table="${id}"]`)).not.toContainText('95%');
  }
  await shot(page, 'groups');
  await page.locator('#groups-goal input[value="trend"]').check();
  await run(page, 'trend');
  await expect(page.locator('[data-table="trend"]')).toContainText('90% CI');
  // By ranks there is no such interval.
  await page.locator('#compare-by').selectOption('rank');
  await expect(page.locator('#ttest-confidence')).toHaveCount(0);
});

test('a linear model: the level is kept with the card, and the usual one is not written', async ({ page }) => {
  await open(page, 'rs:lm', 'lm');
  await pickColumn(page, 'generated-slot-response', 'before');
  await page.locator('#generated-slot-predictors').getByRole('checkbox', { name: 'dose', exact: true }).check();
  const level = page.locator('#generated-confidence');
  await expect(level).toHaveValue('0.95');
  await run(page, 'coefficients');
  await expect(page.locator('[data-table="coefficients"]')).toContainText('95% CI');
  const kept = () => page.evaluate(() => window.__rStatsStudioTest.project().notebook[0].options.generatedForms['rs:lm'].confidence ?? null);
  expect(await kept()).toBeNull();
  await usual(page, 'generated-confidence', '99%').click();
  await expect(level).toHaveValue('0.99');
  await page.locator('.run-button').click();
  await expect(page.locator('[data-table="coefficients"]')).toContainText('99% CI', { timeout: 15000 });
  expect(await kept()).toBe(0.99);
  await shot(page, 'lm');
  await level.fill('1.2');
  await expect(page.locator('#generated-confidence-error')).toBeVisible();
  await page.locator('.run-button').click();
  await expect(page.locator('main')).toContainText('The confidence level must be greater than 0 and less than 1.');
});
