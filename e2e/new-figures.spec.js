import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { pickColumn } from './helpers/pick-column.js';

// The figures of matching, simple slopes and the subgroups of a Cox regression (docs/CHART_COVERAGE.ja.md).
const SAMPLE_BASE = 'https://numero-uno-jpn.github.io/rStats.js/datasets/';
const FIXTURES = new URL('../tests/fixtures/sample-datasets/', import.meta.url);
const shot = async (page, name) => { if (process.env.SHOTS) await page.locator('.result-figures').first().screenshot({ path: `${process.env.SHOTS}/${name}.png` }); };

async function open(page) {
  await page.route(SAMPLE_BASE + '**', async (route) => {
    const csv = /\/([^/]+)\/data\.csv$/.exec(route.request().url());
    return route.fulfill({ contentType: csv ? 'text/csv' : 'application/json', body: await readFile(new URL(csv ? csv[1] + '.csv' : 'catalog.json', FIXTURES)) });
  });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/rStats-Studio/');
  return errors;
}
async function only(page, id, columns) {
  const options = page.locator(`#${id} .column-list-options`);
  const clear = page.locator(`#${id}`).getByRole('button', { name: 'Clear' });
  if (await clear.count()) await clear.click();
  for (const column of columns) await options.locator(`input[value="${column}"]`).check();
}
async function analysis(page, section) {
  if (!(await page.locator('.analysis-picker-button:visible').count())) await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  const button = page.locator('.analysis-picker-button:visible').first();
  if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
  const panel = page.locator('.analysis-picker-panel:visible').first();
  await panel.getByRole('searchbox').fill(section.replace('rs:', ''));
  await panel.locator(`[data-section="${section}"]`).first().click();
}

for (const [section, ids] of [['rs:simSlopes', ['simpleSlopes', 'slopeAlong']], ['rs:johnsonNeyman', ['simpleSlopes', 'slopeAlong']], ['rs:match', ['matchedScores']]]) {
  test(`${section}: the example runs in the app and draws its figures`, async ({ page }) => {
    const errors = await open(page);
    await analysis(page, section);
    await page.getByRole('button', { name: 'Load example' }).click();
    const menu = page.getByRole('menu').getByRole('menuitem');
    if (await menu.count()) await menu.first().click();
    // The sample datasets are asked for first.
    if (section !== 'rs:match') await page.locator('.app-dialog').getByRole('button').last().click();
    await expect(page.locator('.app-toast[data-tone="success"]')).toBeVisible();
    await page.locator('.run-button').click();
    for (const id of ids) {
      const choice = page.locator(`[data-figure-choice="${id}"]`);
      if (ids.length > 1 || await choice.count()) await choice.click();
      await expect(page.locator('[data-figure-loading="true"]')).toHaveCount(0);
      await expect(page.locator('.result-figures svg[role="img"]').first()).toBeVisible();
      await shot(page, `${section.slice(3)}-${id}`);
    }
    expect(errors).toEqual([]);
  });
}

test('covariate balance: the example draws both stages, and the largest distance decides who is matched', async ({ page }) => {
  const errors = await open(page);
  await page.locator('.centre-view-switch [data-view="chart"]:visible').first().click();
  await page.locator('#chart-type-picker-button:visible').click();
  await page.locator('#chart-type-picker-panel [data-section="balance"]').first().click();
  await page.getByRole('button', { name: 'Load example' }).click();
  await page.getByRole('menu', { name: 'Examples for this chart' }).getByRole('menuitem').first().click();
  const figure = page.locator('.chart-plot svg[role="img"]');
  await expect(figure).toHaveAttribute('aria-label', /Covariate balance/);
  await expect(figure).toContainText('diabetes: yes');
  await expect(page.locator('.chart-plot').locator('xpath=ancestor::*[contains(@class,"plot-chart")][1]')).toContainText('After matching');
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/balance.png` });
  await expect(page.locator('#chart-option-balanceTreated')).toBeVisible();
  await expect(page.locator('.chart-builder, main').first()).toContainText('Matched: 64 of 69');
  // The column of the groups is not among the covariates.
  await expect(page.locator('#chart-columns .column-list-options li')).toHaveCount(6);
  await page.locator('#chart-option-balanceCaliper').fill('');
  await page.locator('#chart-option-balanceCaliper').press('Tab');
  await expect(page.locator('.chart-builder, main').first()).toContainText('Matched: 69 of 69');
  expect(errors).toEqual([]);
});

test('Cox regression: the subgroups give a table and a forest plot', async ({ page }) => {
  const errors = await open(page);
  const rows = Array.from({ length: 120 }, (_, i) => [i + 1, i % 2 ? 'new' : 'std', (i >> 1) % 2 ? 'F' : 'M', ['I', 'II', 'III'][i % 3], 5 + ((i * 37) % 60) + (i % 2 ? 8 : 0), i % 4 ? 1 : 0]);
  await page.locator('input[data-kind="data"]').setInputFiles({ name: 'trial.csv', mimeType: 'text/csv', buffer: Buffer.from(['id,arm,sex,stage,months,death', ...rows.map((row) => row.join(','))].join('\n')) });
  await page.locator('.import-dialog button').last().click();
  await expect(page.locator('.import-dialog')).toHaveCount(0);
  const { dataset } = await page.evaluate(() => window.__rStatsStudioTest.project());
  const id = (name) => dataset.variables.find((variable) => variable.name === name).id;
  await analysis(page, 'coxph');
  await pickColumn(page, 'cox-time-variable', 'months');
  await pickColumn(page, 'cox-status-variable', 'death');
  await page.locator('#cox-strata-variable').click();
  await page.locator('#cox-strata-variable-listbox').getByRole('option').first().click();
  await only(page, 'cox-predictors', [id('arm')]);
  await expect(page.locator('#cox-subgroups')).toHaveCount(0);
  await pickColumn(page, 'cox-subgroup-exposure', 'arm');
  await only(page, 'cox-subgroups', [id('sex'), id('stage')]);
  await page.locator('.run-button').click();
  await expect(page.locator('.result-figures svg[role="img"]').first()).toContainText('III');
  await expect(page.locator('[data-table="subgroups"]')).toContainText('stage');
  await shot(page, 'cox-subgroups');
  expect(errors).toEqual([]);
});
