// The content of a model in the generated forms: the field of the other analyses of models, and the same answers (§66).
import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { openModelMore } from './helpers/write-formula.js';
import { foundAnalysis } from './helpers/found-analysis.js';

const SAMPLE_BASE = 'https://numero-uno-jpn.github.io/rStats.js/datasets/';
const FIXTURES = new URL('../tests/fixtures/sample-datasets/', import.meta.url);

async function openExample(page, fn) {
  await page.route(SAMPLE_BASE + '**', async (route) => {
    const path = route.request().url().slice(SAMPLE_BASE.length);
    if (path === 'catalog.json') return route.fulfill({ contentType: 'application/json', body: await readFile(new URL('catalog.json', FIXTURES)) });
    const csv = /\/([^/]+)\/data\.csv$/.exec(path);
    if (csv) return route.fulfill({ contentType: 'text/csv', body: await readFile(new URL(csv[1] + '.csv', FIXTURES)) });
    return route.fulfill({ contentType: 'application/json', body: '{"description":"Fixture"}' });
  });
  await page.goto('/');
  const button = page.locator('.analysis-picker-button:visible').first();
  if (!(await button.count())) await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
  const panel = page.locator('.analysis-picker-panel:visible').first();
  await panel.getByRole('searchbox').fill(fn);
  await (await foundAnalysis(panel, `rs:${fn}`)).click();
  await page.getByRole('button', { name: 'Load example' }).click();
  await page.locator('[data-preset]').first().click();
  await expect(page.locator('.app-toast[data-tone="success"]')).toContainText('and the example settings');
}
const run = (page) => page.getByRole('button', { name: /Run analysis/ }).click();
const formulaOf = (page, fn) => page.evaluate((name) => window.__rStatsStudioTest.project().notebook[0].options.generatedForms[`rs:${name}`].formula, fn);

test('a mixed model: repeated within a person, an effect that depends on a column, how each person changes', async ({ page }) => {
  await openExample(page, 'lmer');
  const content = page.locator('.model-content');
  // A sample's columns have IDs of their own: by the name.
  const predictor = (name) => page.locator('#generated-slot-predictors').getByRole('checkbox', { name, exact: true });
  await expect(content).toContainText('Rows of the same subject_id are alike');
  await run(page);
  await expect(page.locator('.rstats-formatted-output')).toBeAttached({ timeout: 15000 });
  await expect(page.locator('[data-table="effect-1"]')).toHaveCount(0);
  // Nothing added: the chosen columns tell the model.
  expect(await formulaOf(page, 'lmer')).toBeNull();

  await openModelMore(page);
  await page.locator('.model-add-product').click();
  await page.locator('.model-part .part-take').click();
  await page.locator('.model-slopes input').check();
  await run(page);
  await expect(page.locator('[data-table="effect-1"] tbody tr')).toHaveCount(3, { timeout: 15000 });
  expect(await formulaOf(page, 'lmer')).toBe('outcome ~ time + treatment + time:treatment + (1 + time | subject_id)');

  // Another predictor joins; what was added stays.
  await predictor('age_years').check();
  await expect(content.locator('[data-part="product"]')).toHaveCount(1);
  await expect(page.locator('.model-slopes input[value="time"]')).toBeChecked();
  // The column of the change leaves, and its parts with it.
  await predictor('time').uncheck();
  await expect(content.locator('[data-part]')).toHaveCount(0);
  await expect(page.locator('.model-text textarea')).toHaveValue('outcome ~ treatment + age_years + (1 | subject_id)');
});

test('a model whose result does not answer them has the same field without the buttons', async ({ page }) => {
  await openExample(page, 'rlm');
  await expect(page.locator('.model-content')).toContainText('is explained by');
  await expect(page.locator('.model-add-product, .model-add-curve')).toHaveCount(0);
  await run(page);
  await expect(page.locator('.rstats-formatted-output')).toBeAttached({ timeout: 15000 });
});
