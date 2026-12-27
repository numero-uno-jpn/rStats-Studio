import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { chooseColumns } from './helpers/choose-columns.js';
import { pickColumn } from './helpers/pick-column.js';

// The settings and tables added to the tests of a table, the t-test of pairs and the survival curves.
const { data } = JSON.parse(readFileSync(new URL('../tests/fixtures/strata-signs-trend.json', import.meta.url), 'utf8'));
const csvOf = (columns) => [Object.keys(columns).join(','), ...Object.values(columns)[0].map((_, i) => Object.values(columns).map((values) => values[i] ?? '').join(','))].join('\n');
const [LANG, WIDTH] = [process.env.SHOT_LOCALE ?? 'en', Number(process.env.SHOT_WIDTH ?? 1280)];
const shot = async (page, name) => { if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${LANG}-${name}.png` }); };

async function open(page, section, columns = data) {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.setViewportSize({ width: WIDTH, height: 900 });
  await page.addInitScript(([locale, theme]) => { localStorage.setItem('rStatsStudioLocale', locale); localStorage.setItem('rStatsStudioTheme', theme); }, [LANG, process.env.SHOT_THEME ?? 'light']);
  await page.goto('/');
  await page.locator('input[data-kind="data"]').setInputFiles({ name: 'three.csv', mimeType: 'text/csv', buffer: Buffer.from(csvOf(columns)) });
  await page.locator('.import-dialog button').last().click();
  await expect(page.locator('.import-dialog')).toHaveCount(0);
  if (!(await page.locator('.analysis-picker-button:visible').count())) await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  const button = page.locator('.analysis-picker-button:visible').first();
  if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
  const panel = page.locator('.analysis-picker-panel:visible').first();
  await panel.locator(`[data-section="${section}"]`).first().click();
  return { errors, pick: (field, name) => pickColumn(page, field, name) };
}
const run = (page) => page.locator('.run-button').click();

test('a contingency table within the levels of a third column', async ({ page }) => {
  const { errors, pick } = await open(page, 'contingency');
  await pick('contingency-row-variable', 'ok');
  await pick('contingency-column-variable', 'drug');
  await pick('contingency-strata', 'site');
  await shot(page, 'strata-form');
  await run(page);
  const table = page.locator('[data-table="strata"]');
  await expect(table).toContainText(/Mantel.Haenszel/);
  await expect(table.locator('tbody tr')).toHaveCount(5);
  await table.scrollIntoViewIfNeeded();
  await shot(page, 'strata');
  await page.locator('[data-table="strataTests"]').scrollIntoViewIfNeeded();
  await shot(page, 'strata-tests');
  // Answers of the same people have no strata to choose.
  await page.locator('#contingency-test').selectOption('kappa');
  await expect(page.locator('#contingency-strata')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('signed ranks and signs of pairs', async ({ page }) => {
  const { errors, pick } = await open(page, 'repeated');
  for (const name of ['before', 'after']) await page.locator('#repeated-variables .column-list-options').getByRole('checkbox', { name, exact: true }).check();
  // Beside a t-test only in cards from before: ranks are a choice of their own.
  await expect(page.locator('#ttest-signed')).toHaveCount(0);
  await page.locator('#compare-by').selectOption('rank');
  await shot(page, 'signed-form');
  await run(page);
  const table = page.locator('[data-table="signed"]');
  await expect(table).toContainText('62 / 154');
  await table.scrollIntoViewIfNeeded();
  await shot(page, 'signed');
  expect(errors).toEqual([]);
});

test('the trend of survival over three ordered groups', async ({ page }) => {
  const { errors, pick } = await open(page, 'survival');
  await pick('survival-time-variable', 'time');
  await pick('survival-status-variable', 'event');
  await pick('survival-group-variable', 'drug');
  await expect(page.locator('#survival-trend')).toHaveCount(0);
  await pick('survival-group-variable', 'grade');
  await page.locator('#survival-trend').check();
  await expect(page.locator('#survival-trend-note')).toHaveText('g1 < g2 < g3');
  await page.locator('#survival-trend').scrollIntoViewIfNeeded();
  await shot(page, 'trend-form');
  await run(page);
  const table = page.locator('[data-survival-trend]');
  await expect(table).toBeVisible();
  await table.scrollIntoViewIfNeeded();
  await shot(page, 'trend');
  expect(errors).toEqual([]);
});

test('a logistic regression of events and totals', async ({ page }) => {
  const { data: grouped } = JSON.parse(readFileSync(new URL('../tests/fixtures/glm-grouped.json', import.meta.url), 'utf8'));
  const { errors, pick } = await open(page, 'glm', grouped);
  await pick('glm-response-variable', 'events');
  await expect(page.locator('#glm-trials')).toHaveCount(0);
  await page.locator('#glm-family').selectOption('binomial');
  await pick('glm-trials', 'total');
  const { dataset } = await page.evaluate(() => window.__rStatsStudioTest.project());
  await chooseColumns(page, 'glm-predictors', ['dose', 'sex'].map((name) => dataset.variables.find((variable) => variable.name === name).id));
  await shot(page, 'grouped-form');
  await run(page);
  const table = page.locator('[data-table="coefficients"]');
  await expect(table).toContainText('323');
  // Five doses are read as categories: 1 + 4 + 1.
  await expect(table.locator('tbody tr')).toHaveCount(6);
  await table.scrollIntoViewIfNeeded();
  await shot(page, 'grouped');
  expect(errors).toEqual([]);
});

test('bias and the limits without a normal distribution beside a Bland–Altman plot', async ({ page }) => {
  const { data: pairs } = JSON.parse(readFileSync(new URL('../tests/fixtures/bland-altman-bias.json', import.meta.url), 'utf8'));
  const { errors, pick } = await open(page, 'bland-altman', pairs);
  await pick('bland-altman-x', 'x');
  await pick('bland-altman-y', 'y');
  await run(page);
  await expect(page.locator('[data-table="agreementBias"] tbody tr')).toHaveCount(4);
  // The plot and its limits come first.
  expect(await page.locator('.bland-altman-results, [data-table="agreementBias"]').first().getAttribute('class')).toContain('bland-altman-results');
  await page.locator('[data-table="agreementBias"]').scrollIntoViewIfNeeded();
  await shot(page, 'bias');
  await page.locator('[data-table="agreementPercentiles"]').scrollIntoViewIfNeeded();
  await shot(page, 'percentiles');
  expect(errors).toEqual([]);
});
