import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { foundAnalysis } from './helpers/found-analysis.js';

// The rStats.js sample datasets are answered from thinned local copies (tests/fixtures/sample-datasets),
// so the tests do not depend on the rStats.js site.
const SAMPLE_BASE = 'https://numero-uno-jpn.github.io/rStats.js/datasets/';
const FIXTURES = new URL('../tests/fixtures/sample-datasets/', import.meta.url);

async function serveSamples(page, { fail = false } = {}) {
  const requests = [];
  await page.route(SAMPLE_BASE + '**', async (route) => {
    const path = route.request().url().slice(SAMPLE_BASE.length);
    requests.push(path);
    if (fail) return route.fulfill({ status: 503, body: 'unavailable' });
    if (path === 'catalog.json') return route.fulfill({ contentType: 'application/json', body: await readFile(new URL('catalog.json', FIXTURES)) });
    const csv = /\/([^/]+)\/data\.csv$/.exec(path);
    if (csv) return route.fulfill({ contentType: 'text/csv', body: await readFile(new URL(csv[1] + '.csv', FIXTURES)) });
    if (path.endsWith('metadata.json')) return route.fulfill({ contentType: 'application/json', body: JSON.stringify({ description: 'Fixture description.' }) });
    return route.fulfill({ status: 404, body: '' });
  });
  return requests;
}

async function selectAnalysis(page, section) {
  // The analysis picker shows in the "Analysis" view: switch to it first.
  if (!(await page.locator('.analysis-picker-button:visible').count())) await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  const button = page.locator('.analysis-picker-button:visible').first();
  if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
  await page.locator('.analysis-picker-panel:visible').first().locator('[data-section="' + section + '"]').click();
}

async function loadExample(page, id) {
  await page.getByRole('button', { name: 'Load example' }).click();
  await page.getByRole('menu', { name: 'Examples for this analysis' }).locator(`[data-preset="${id}"]`).click();
}

// Confirm the download and wait until the example is in (loading replaces any result).
async function confirmDownload(page) {
  const dialog = page.locator('.app-dialog');
  await expect(dialog).toContainText('sample data site (github.io)');
  await dialog.getByRole('button', { name: 'Open', exact: true }).click();
  await expect(page.locator('.app-toast[data-tone="success"]')).toContainText('and the example settings');
}

async function runAndExpectOutput(page, text) {
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.results-card .rstats-formatted-output').first()).toContainText(text, { timeout: 20000 });
}

test('nothing is downloaded until a sample is chosen', async ({ page }) => {
  const requests = await serveSamples(page);
  await page.goto('/');
  await selectAnalysis(page, 'groups');
  await page.getByRole('button', { name: 'Load example' }).click();
  await expect(page.getByRole('menuitem', { name: /Do male and female penguins differ in body mass.*344 penguins.*Columns used: body_mass_g, sex/ })).toBeVisible();
  await page.keyboard.press('Escape');
  expect(requests).toEqual([]);
});

test('t-test example: downloads the penguins after confirmation, sets the columns and runs', async ({ page }) => {
  await serveSamples(page);
  await page.goto('/');
  await selectAnalysis(page, 'groups');
  await loadExample(page, 'ttests-penguins');
  await confirmDownload(page);
  await expect(page.locator('.app-toast[data-tone="success"]').last()).toContainText('Loaded the data "Body measurements of penguins" and the example settings.');
  await expect(page.locator('.analysis-worksheet-heading strong')).toHaveText('Palmer Archipelago penguins (simplified)');
  await runAndExpectOutput(page, /Welch/);
});

test('cancelling the download keeps the current data', async ({ page }) => {
  await serveSamples(page);
  await page.goto('/');
  const name = await page.locator('.analysis-worksheet-heading strong').textContent();
  await selectAnalysis(page, 'groups');
  await loadExample(page, 'anova-penguins');
  await page.locator('.app-dialog').getByRole('button', { name: 'Cancel' }).click();
  await expect(page.locator('.analysis-worksheet-heading strong')).toHaveText(name);
});

test('Cox example: the 0/1 treatment is a group and the formula is built from the chosen columns', async ({ page }) => {
  await serveSamples(page);
  await page.goto('/');
  await selectAnalysis(page, 'coxph');
  await loadExample(page, 'coxph-cohort');
  await confirmDownload(page);
  await runAndExpectOutput(page, 'Likelihood ratio test');
  expect(await page.evaluate(() => window.__rStatsStudioTest.project().notebook[0].options.coxFormula)).toBe('Surv(follow_up_time, event) ~ factor(treatment) + age_years + biomarker_z');
});

test('meta-analysis example from the rStats.js synthetic data runs', async ({ page }) => {
  await serveSamples(page);
  await page.goto('/');
  await selectAnalysis(page, 'meta');
  await loadExample(page, 'meta-sample');
  await confirmDownload(page);
  await runAndExpectOutput(page, 'random effects');
});

test('a Studio example loads without downloading anything', async ({ page }) => {
  const requests = await serveSamples(page);
  await page.goto('/');
  await selectAnalysis(page, 'arima');
  await loadExample(page, 'arima-builtin');
  await expect(page.locator('#arima-value-variable')).toHaveAttribute('data-value', 'value');
  await expect(page.locator('.app-dialog')).not.toBeVisible();
  expect(requests).toEqual([]);
});

test('Data menu: open a sample dataset with its licence and source shown', async ({ page }) => {
  await serveSamples(page);
  await page.goto('/');
  await page.getByRole('button', { name: 'Data menu' }).click();
  await page.getByRole('menu', { name: 'Data menu' }).getByRole('menuitem', { name: 'Open sample data…' }).click();
  const dialog = page.locator('.sample-data-dialog');
  await dialog.locator('[data-sample-id="iris"]').click();
  await expect(dialog.locator('.sample-data-detail')).toContainText('CC BY 4.0');
  await expect(dialog.locator('.sample-data-detail')).toContainText('https://doi.org/10.24432/C56C76');
  await expect(dialog.locator('.sample-data-detail')).toContainText('Fixture description.');
  await dialog.getByRole('button', { name: 'Open', exact: true }).click();
  await expect(dialog).not.toBeVisible();
  await expect(page.locator('.analysis-worksheet-heading strong')).toHaveText('Iris');
  await expect(page.locator('.analysis-worksheet-heading small')).toContainText('50');
});

test('a failed download is explained in a toast and the data stay', async ({ page }) => {
  await serveSamples(page, { fail: true });
  await page.goto('/');
  const name = await page.locator('.analysis-worksheet-heading strong').textContent();
  await selectAnalysis(page, 'descriptives');
  await loadExample(page, 'descriptives-penguins');
  await expect(page.locator('.app-toast[data-tone="error"]')).toContainText('503');
  await expect(page.locator('.analysis-worksheet-heading strong')).toHaveText(name);
});

// Examples of the generated analyses (the bindings' `example`, docs/presets/PRESETS_BRIEF.md).
async function openGenerated(page, fn) {
  // The analysis picker shows in the "Analysis" view: switch to it first.
  if (!(await page.locator('.analysis-picker-button:visible').count())) await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  const button = page.locator('.analysis-picker-button:visible').first();
  if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
  const panel = page.locator('.analysis-picker-panel:visible').first();
  await panel.getByRole('searchbox').fill(fn);
  await (await foundAnalysis(panel, `rs:${fn}`)).click();
  await expect(page.locator(`.generated-form[data-function="${fn}"]`)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Load example' })).toBeVisible();
}

test('a generated analysis loads its example: sample data, columns in the formula, category order', async ({ page }) => {
  await serveSamples(page);
  await page.goto('/');
  await openGenerated(page, 'tTest');
  await loadExample(page, 'tTest:sig-02');
  await confirmDownload(page);
  await expect(page.locator('.generated-formula-preview')).toHaveText('body_mass_g ~ sex');
  await runAndExpectOutput(page, 'Welch Two Sample t-test');
});

test('an example that uses a fitted model makes the model card first (emmeans of lm)', async ({ page }) => {
  await serveSamples(page);
  await page.goto('/');
  await openGenerated(page, 'emmeans');
  await loadExample(page, 'emmeans:sig-03');
  await confirmDownload(page);
  await expect(page.locator('#research-notebook .notebook-block')).toHaveCount(1);
  await expect(page.locator('#research-notebook .notebook-block')).toContainText('Linear model');
  await expect(page.locator('#generated-object')).not.toHaveValue('');
  await runAndExpectOutput(page, 'emmean');
  // The code in the report starts with that of the model (docs/UI_SPECIFICATION.ja.md §82).
  await page.locator('.result-export-button').click();
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('[data-export="save-report"]').click()]);
  expect(await readFile(await download.path(), 'utf8')).toMatch(/const fit = lm\([\s\S]*const means = emmeans\(fit,/);
});

test('examples with data made for Studio, and with typed values only', async ({ page }) => {
  await page.goto('/');
  await openGenerated(page, 'mcnemarTest');
  await loadExample(page, 'mcnemarTest:table');
  await expect(page.locator('.analysis-worksheet-heading strong')).toHaveText('Paired test results (2 × 2 counts)');
  await runAndExpectOutput(page, 'McNemar');
  await openGenerated(page, 'pwrTTest');
  await loadExample(page, 'pwrTTest:sig-01');
  await runAndExpectOutput(page, 'power');
});

test('an example whose made data has categories and counts loads and runs (free1way, basic-vectors)', async ({ page }) => {
  await page.goto('/');
  await openGenerated(page, 'free1way');
  await loadExample(page, 'free1way:sig-01');
  await expect(page.locator('.app-toast[data-tone="success"]')).toBeVisible();
  await expect(page.locator('.analysis-worksheet-heading strong')).toHaveText('Synthetic basic vectors');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.results-card .rstats-formatted-output').first()).not.toBeEmpty({ timeout: 20000 });
});

test('choosing an example of the data already open applies only its settings (no download, no replacing)', async ({ page }) => {
  await serveSamples(page);
  await page.goto('/');
  await selectAnalysis(page, 'groups');
  await loadExample(page, 'ttests-penguins');
  await confirmDownload(page);
  await loadExample(page, 'ttests-penguins');
  await expect(page.locator('.app-dialog')).not.toBeVisible();
  await expect(page.locator('.app-toast[data-tone="success"]').last()).toContainText('Loaded the example settings for "Body measurements of penguins".');
  await runAndExpectOutput(page, /Welch/);
  // Other data replace the open data; choosing the same example again applies only its settings.
  await openGenerated(page, 'free1way');
  await loadExample(page, 'free1way:sig-01');
  await expect(page.locator('.app-toast[data-tone="success"]').last()).toContainText('Loaded the data "Synthetic basic vectors" and the example settings.');
  await loadExample(page, 'free1way:sig-01');
  await expect(page.locator('.app-toast[data-tone="success"]').last()).toContainText('Loaded the example settings for "Synthetic basic vectors".');
});

test('ordinal regression and a regression with an interaction: examples with made data run as they are loaded', async ({ page }) => {
  const requests = await serveSamples(page);
  await page.goto('/');
  await selectAnalysis(page, 'regression');
  await loadExample(page, 'regression-ordinal');
  await expect(page.locator('.app-toast[data-tone="success"]')).toContainText('and the example settings');
  await runAndExpectOutput(page, 'None|Mild');
  await loadExample(page, 'regression-ordinal-interaction');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.results-card')).toContainText('Does the effect of treatment depend on sex?', { timeout: 20000 });
  expect(requests).toEqual([]);
});

test('a long table of a result is printed whole', async ({ page }) => {
  await serveSamples(page);
  await page.goto('/');
  await selectAnalysis(page, 'meta-influence');
  await loadExample(page, 'meta-influence-sample');
  await confirmDownload(page);
  await page.locator('.run-button').click();
  const table = page.locator('.result-figure-table').filter({ has: page.locator('.paper-table-more') }).first();
  await expect(table.locator('tbody tr')).toHaveCount(20, { timeout: 15000 });
  // The browser's own print.
  const printed = await page.evaluate(async () => { window.dispatchEvent(new Event('beforeprint')); await Promise.resolve(); return Math.max(...[...document.querySelectorAll('.paper-table tbody')].map((body) => body.rows.length)); });
  expect(printed).toBeGreaterThan(25);
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  await expect(table.locator('tbody tr')).toHaveCount(20);
  // The app's: all rows are there when the page is taken.
  await page.evaluate(() => { window.print = () => { window.__rows = Math.max(...[...document.querySelectorAll('.paper-table tbody')].map((body) => body.rows.length)); }; });
  await page.locator('.result-export-button').click();
  await page.locator('[data-export="print"]').click();
  await expect.poll(() => page.evaluate(() => window.__rows)).toBe(printed);
});

test('an example whose data come after the user went to another analysis changes nothing there', async ({ page }) => {
  await serveSamples(page);
  let send;
  const held = new Promise((resolve) => { send = resolve; });
  await page.route(SAMPLE_BASE + '**/data.csv', async (route) => { await held; await route.fallback(); });
  await page.goto('/');
  await selectAnalysis(page, 'descriptives');
  const data = () => page.evaluate(() => window.__rStatsStudioTest.project().dataset.name);
  const before = await data();
  await page.locator('.options-card').getByRole('button', { name: 'Load example' }).click();
  await page.locator('.analysis-preset-item[data-preset="descriptives-penguins"]').click();
  const asked = page.waitForRequest(SAMPLE_BASE + '**/data.csv');
  await page.getByRole('button', { name: 'Open', exact: true }).last().click();
  await asked;
  await selectAnalysis(page, 'groups');
  const answered = page.waitForResponse(SAMPLE_BASE + '**/data.csv');
  send();
  await (await answered).finished();
  // The examples can be chosen again: the one before is over.
  await expect(page.locator('.options-card').getByRole('button', { name: 'Load example' })).toBeEnabled();
  expect(await data()).toBe(before);
  await expect(page.locator('.app-toast')).toHaveCount(0);
});
