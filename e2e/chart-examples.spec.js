import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

// "Load example" in the chart tool (data/chart-examples.js). The sample datasets are answered from local copies.
const SAMPLE_BASE = 'https://numero-uno-jpn.github.io/rStats.js/datasets/';
const FIXTURES = new URL('../tests/fixtures/sample-datasets/', import.meta.url);

async function openCharts(page) {
  await page.route(SAMPLE_BASE + '**', async (route) => {
    const csv = /\/([^/]+)\/data\.csv$/.exec(route.request().url());
    return route.fulfill({ contentType: csv ? 'text/csv' : 'application/json', body: await readFile(new URL(csv ? csv[1] + '.csv' : 'catalog.json', FIXTURES)) });
  });
  await page.goto('/');
  await page.locator('.centre-view-switch [data-view="chart"]:visible').first().click();
}
async function choose(page, kind) {
  await page.locator('#chart-type-picker-button:visible').click();
  await page.locator(`#chart-type-picker-panel [data-section="${kind}"]`).first().click();
}
async function loadExample(page) {
  await page.getByRole('button', { name: 'Load example' }).click();
  await page.getByRole('menu', { name: 'Examples for this chart' }).getByRole('menuitem').first().click();
}
const figure = (page) => page.locator('.chart-plot svg[role="img"]');
const dataName = (page) => page.locator('.analysis-worksheet-heading strong');

test('an example brings its data, columns and settings, and Ctrl+Z brings the data back', async ({ page }) => {
  await openCharts(page);
  const before = await dataName(page).textContent();
  // The data at the start have no dates; the example can be reached from the type all the same.
  await page.locator('#chart-type-picker-button:visible').click();
  await expect(page.locator('#chart-type-picker-panel [data-section="timeline"]').first()).toHaveAttribute('data-missing', 'true');
  await page.locator('#chart-type-picker-panel [data-section="timeline"]').first().click();
  await loadExample(page);
  await expect(page.locator('.app-toast[data-tone="success"]')).toContainText('Loaded the data "Daily temperature and emergency visits (synthetic)" and the example settings.');
  await expect(page.locator('.app-dialog')).not.toBeVisible();
  await expect(dataName(page)).toHaveText('Daily temperature and emergency visits (synthetic)');
  await expect(page.locator('#chart-x')).toContainText('Date');
  await expect(figure(page)).toContainText('Emergency visits');
  await expect(page.locator('#chart-option-timeTrend')).toHaveValue('moving');
  await expect(page.locator('.chart-error')).toHaveCount(0);
  await page.locator('body').press('Control+z');
  await expect(dataName(page)).toHaveText(before);
});

test('settings made before do not change the example; the looks stay', async ({ page }) => {
  await openCharts(page);
  await choose(page, 'bar');
  await page.locator('#chart-option-barSort').selectOption('level');
  await page.locator('#chart-option-orientation').selectOption('horizontal');
  await page.locator('#chart-option-title').fill('My own title');
  await page.locator('#chart-option-title').press('Tab');
  await page.locator('#chart-option-grid').uncheck();
  await expect(figure(page)).toBeVisible();
  await loadExample(page);
  // A sample dataset: its licence and source are shown before it is downloaded.
  const dialog = page.locator('.app-dialog');
  await expect(dialog).toContainText('Palmer Archipelago penguins');
  await dialog.getByRole('button', { name: 'Open', exact: true }).click();
  await expect(page.locator('#chart-x')).toContainText('island');
  await expect(page.locator('#chart-group')).toContainText('species');
  await expect(page.locator('#chart-option-orientation')).toHaveValue('vertical');
  await expect(page.locator('#chart-option-barSort')).toHaveValue('value');
  await expect(page.locator('#chart-option-title')).toHaveValue('');
  await expect(page.locator('#chart-option-grid')).not.toBeChecked();
  await expect(figure(page)).toContainText('Torgersen');
  // The next example of the same data asks nothing and leaves the data as they are.
  await choose(page, 'treemap');
  await loadExample(page);
  await expect(page.locator('.app-toast[data-tone="success"]').last()).toContainText('Loaded the example settings for "Body measurements of penguins".');
  await expect(page.locator('#chart-columns .column-list-chosen .column-row')).toHaveCount(2);
});

test('the ROC curve and the correlogram: their own settings go back too', async ({ page }) => {
  await openCharts(page);
  await choose(page, 'acf');
  const covariance = page.locator('.chart-controls select').filter({ has: page.locator('option[value="covariance"]') });
  await covariance.selectOption('covariance');
  await page.locator('.chart-controls input[type="number"]').fill('3');
  await loadExample(page);
  await expect(covariance).toHaveValue('correlation');
  await expect(page.locator('.chart-controls input[type="number"]')).toHaveValue('');
  await choose(page, 'roc');
  await loadExample(page);
  await page.locator('.app-dialog').getByRole('button', { name: 'Open', exact: true }).click();
  await expect(page.locator('.chart-summary')).toContainText('0.9');
});

test('data without a numeric column: the example of a type that needs one can still be loaded', async ({ page }) => {
  await openCharts(page);
  await choose(page, 'datecount');
  await loadExample(page);
  await expect(dataName(page)).toHaveText('Cases in an outbreak (synthetic)');
  await choose(page, 'swimmer');
  await expect(page.locator('.chart-error[role="alert"]')).toBeVisible();
  await expect(page.locator('.chart-error[role="alert"]')).toBeInViewport(); // where the chart would be, not below the settings
  await loadExample(page);
  await expect(page.locator('#chart-x')).toContainText('Months on treatment');
  await expect(figure(page)).toContainText('P24');
  await expect(page.locator('.chart-error[role="alert"]')).toHaveCount(0);
});

test('the CONSORT example has typed numbers only: the data stay', async ({ page }) => {
  await openCharts(page);
  const before = await dataName(page).textContent();
  await choose(page, 'consort');
  await page.locator('#consort-assessed').fill('999');
  await page.locator('#consort-assessed').press('Tab');
  await loadExample(page);
  await expect(page.locator('#consort-assessed')).toHaveValue('200');
  await expect(figure(page)).toContainText('(n = 170)');
  await expect(dataName(page)).toHaveText(before);
});
