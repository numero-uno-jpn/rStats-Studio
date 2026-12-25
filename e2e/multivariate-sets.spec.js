import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';

// Canonical correlation and multiple correspondence analysis from the choice of columns to the tables, the map and the new columns.
const { data } = JSON.parse(readFileSync(new URL('../tests/fixtures/multivariate-sets.json', import.meta.url), 'utf8'));
const names = Object.keys(data);
const csv = [names.join(','), ...data.a.map((_, i) => names.map((name) => data[name][i] ?? '').join(','))].join('\n');
const shot = async (page, name) => { if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${name}.png` }); };

async function open(page, method) {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/rStats-Studio/');
  await page.locator('input[data-kind="data"]').setInputFiles({ name: 'sets.csv', mimeType: 'text/csv', buffer: Buffer.from(csv) });
  await page.locator('.import-dialog button').last().click();
  await expect(page.locator('.import-dialog')).toHaveCount(0);
  if (!(await page.locator('.analysis-picker-button:visible').count())) await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  const button = page.locator('.analysis-picker-button:visible').first();
  if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
  const panel = page.locator('.analysis-picker-panel:visible').first();
  await panel.getByRole('searchbox').fill(method === 'mca' ? 'multiple correspondence' : 'canonical correlation');
  await panel.locator('[data-section="multivariate"]').first().click();
  await page.locator('#multivariate-method').selectOption(method);
  const { dataset } = await page.evaluate(() => window.__rStatsStudioTest.project());
  return { errors, id: (name) => dataset.variables.find((variable) => variable.name === name).id };
}
const choose = async (page, field, ids) => { for (const id of ids) await page.locator(`#${field} .column-list-options input[value="${id}"]`).check(); };

test('canonical correlation: two sets of columns, the pairs and the scores as columns', async ({ page }) => {
  const { errors, id } = await open(page, 'cancor');
  await choose(page, 'multivariate-canonical-first', ['a', 'b', 'c'].map(id));
  // A column of the first set is not offered for the second.
  await expect(page.locator(`#multivariate-canonical-second .column-list-options input[value="${id('a')}"]`)).toHaveCount(0);
  await choose(page, 'multivariate-canonical-second', ['d', 'e'].map(id));
  await shot(page, 'cancor-form');
  await page.locator('.run-button').click();
  await expect(page.locator('[data-table="canonical"]')).toContainText('0.631');
  await expect(page.locator('[data-table="canonicalFirst"]')).toContainText('Loading');
  await expect(page.locator('.result-figures svg[role="img"]').first()).toBeVisible();
  for (const table of ['canonical', 'canonicalFirst', 'canonicalShares']) { await page.locator(`[data-table="${table}"]`).scrollIntoViewIfNeeded(); await shot(page, table); }
  await page.locator('.result-figures').first().scrollIntoViewIfNeeded();
  await shot(page, 'cancor-figure');
  await page.getByRole('button', { name: /^Add to the data as columns/ }).click();
  await expect(page.getByRole('dialog')).toContainText('First set: canonical score 1');
  expect(errors).toEqual([]);
});

test('multiple correspondence analysis: the map, the categories and a column that is only placed on it', async ({ page }) => {
  const { errors, id } = await open(page, 'mca');
  await choose(page, 'multivariate-mca-variables', ['q1', 'q2', 'q3', 'q4'].map(id));
  const added = page.locator('#multivariate-mca-supplementary');
  await added.getByRole('button', { name: /^Choose columns/ }).click();
  await added.locator(`input[value="${id('sex')}"]`).check();
  await shot(page, 'mca-form');
  await page.locator('.run-button').click();
  await expect(page.locator('[data-table="mcaCategories"]')).toContainText('sex: F *');
  await expect(page.locator('[data-table="mcaRatios"]')).toContainText('q1');
  const map = page.locator('.result-figures svg[role="img"]').first();
  await expect(map).toContainText('high');
  for (const table of ['mcaAxes', 'mcaCategories', 'mcaRatios']) { await page.locator(`[data-table="${table}"]`).scrollIntoViewIfNeeded(); await shot(page, table); }
  await page.locator('.result-figures').first().scrollIntoViewIfNeeded();
  await shot(page, 'mca-figure');
  expect(errors).toEqual([]);
});
