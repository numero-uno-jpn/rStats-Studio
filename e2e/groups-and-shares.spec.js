import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { chooseColumns } from './helpers/choose-columns.js';
import { pickColumn } from './helpers/pick-column.js';

// Goodness of fit of the categories, discriminant analysis with categories, and the effect sizes beside the tests.
const read = (name) => JSON.parse(readFileSync(new URL(`../tests/fixtures/${name}.json`, import.meta.url), 'utf8')).data;
const data = read('discriminant-categories');
const csvOf = (columns) => [Object.keys(columns).join(','), ...Object.values(columns)[0].map((_, i) => Object.values(columns).map((values) => values[i] ?? '').join(','))].join('\n');
const [LANG, WIDTH] = [process.env.SHOT_LOCALE ?? 'en', Number(process.env.SHOT_WIDTH ?? 1280)];
const shot = async (page, name) => { if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${LANG}-${name}.png` }); };

async function open(page, section, columns = data) {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.setViewportSize({ width: WIDTH, height: 900 });
  await page.addInitScript(([locale, theme]) => { localStorage.setItem('rStatsStudioLocale', locale); localStorage.setItem('rStatsStudioTheme', theme); }, [LANG, process.env.SHOT_THEME ?? 'light']);
  await page.goto('/');
  await page.locator('input[data-kind="data"]').setInputFiles({ name: 'groups.csv', mimeType: 'text/csv', buffer: Buffer.from(csvOf(columns)) });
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

test('the shares of the categories against those expected', async ({ page }) => {
  const { errors, pick } = await open(page, 'frequencies');
  await pick('frequency-variable', 'job');
  await page.locator('#frequency-goodness').selectOption('given');
  for (const [i, value] of ['50', '25', '25'].entries()) { const box = page.locator(i ? `#frequency-shares-${i}` : '#frequency-shares'); await box.fill(value); await box.blur(); }
  await page.locator('#frequency-goodness').scrollIntoViewIfNeeded();
  await shot(page, 'goodness-form');
  await run(page);
  const table = page.locator('[data-table="goodness"]');
  await expect(table.locator('tbody tr')).toHaveCount(3);
  await table.scrollIntoViewIfNeeded();
  await shot(page, 'goodness');
  // Another column has other categories: their shares are asked for again.
  await pick('frequency-variable', 'sex');
  await expect(page.locator('#frequency-shares')).toHaveValue('');
  expect(errors).toEqual([]);
});

test('discriminant analysis with columns of words', async ({ page }) => {
  const { errors, pick } = await open(page, 'multivariate');
  await page.locator('#multivariate-method').selectOption('lda');
  await pick('multivariate-lda-grouping', 'g');
  const { dataset } = await page.evaluate(() => window.__rStatsStudioTest.project());
  await chooseColumns(page, 'multivariate-lda-predictors', ['sex', 'job', 'age'].map((name) => dataset.variables.find((variable) => variable.name === name).id));
  await page.locator('#multivariate-lda-cv').check();
  await page.locator('#multivariate-lda-predictors').scrollIntoViewIfNeeded();
  await shot(page, 'lda-form');
  await run(page);
  await expect(page.locator('[data-table="classified"] tbody tr')).toHaveCount(3);
  await expect(page.locator('[data-table="categoryScores"] tbody tr')).toHaveCount(5);
  await expect(page.locator('.multivariate-lda-results')).toContainText('job: y');
  await page.locator('[data-table="classified"]').scrollIntoViewIfNeeded();
  await shot(page, 'lda-groups');
  await page.locator('[data-table="categoryRanges"]').scrollIntoViewIfNeeded();
  await shot(page, 'lda-scores');
  expect(errors).toEqual([]);
});

test('effect sizes of the rank tests and of a table', async ({ page }) => {
  const { errors, pick } = await open(page, 'groups', read('rank-and-table-effects'));
  await pick('outcome-variable', 'y');
  await pick('group-variable', 'two');
  await page.locator('#compare-by').selectOption('rank');
  await page.locator('#nonparametric-two-group-test').selectOption('wilcoxon');
  await run(page);
  const table = page.locator('[data-table="test"]');
  await expect(table).toContainText(/r = 0[.,]476/);
  await table.scrollIntoViewIfNeeded();
  await shot(page, 'rank-effect');
  expect(errors).toEqual([]);
});

test('frequencies: the level and the method of the intervals are chosen; the figure can do without them', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1000 });
  const { errors, pick } = await open(page, 'frequencies');
  await pick('frequency-variable', 'job');
  await page.locator('#frequency-test-confidence').fill('0.8');
  await page.locator('#frequency-ci-method').selectOption('clopper-pearson');
  await page.getByRole('button', { name: 'Run analysis' }).click();
  const table = page.locator('[data-table="frequencies"]');
  await expect(table.locator('thead')).toContainText('80% CI');
  await expect(table).toContainText('Clopper–Pearson');
  const figures = page.locator('.result-figures');
  const svg = figures.locator('.plot-chart-host svg[role="img"]');
  await expect(svg).toContainText('80% CI');
  const lines = () => svg.locator('[aria-label="rule"] line').count();
  const before = await lines();
  await page.locator('#figure-option-showInterval').uncheck();
  await expect(svg).not.toContainText('CI');
  await expect.poll(lines).toBeLessThan(before);
  await expect(table.locator('thead')).toContainText('80% CI');
  await page.locator('#figure-option-showInterval').check();
  await expect(svg).toContainText('80% CI');
  expect(errors).toEqual([]);
});
