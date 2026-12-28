import { test, expect } from '@playwright/test';
import { foundAnalysis } from './helpers/found-analysis.js';

// Back and Forward between the views, with the result still there (useViewHistory.js; UI specification §83).

const view = (page, name) => page.locator(`.centre-view-switch [data-view="${name}"]:visible`).first();
const results = (page) => page.locator('.results-card');
const paneTop = (page) => page.evaluate(() => document.querySelector('.centre-pane').scrollTop + window.scrollY);

async function openAnalysis(page, section) {
  await view(page, 'analysis').click();
  const button = page.locator('.analysis-picker-button:visible').first();
  if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
  await page.locator('.analysis-picker-panel:visible').first().locator(`[data-section="${section}"]`).click();
}
async function runAndOpenChart(page) {
  await page.goto('/');
  await openAnalysis(page, 'groups');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  const open = page.locator('.result-figures-open').first();
  await open.scrollIntoViewIfNeeded();
  const top = await paneTop(page);
  await open.click();
  await expect(page.locator('.chart-builder')).toBeVisible();
  return top;
}

test('Back from the chart tool returns to the result where it was read, Forward to the chart', async ({ page }) => {
  const top = await runAndOpenChart(page);
  expect(top).toBeGreaterThan(100);
  await page.goBack();
  await expect(results(page)).toBeVisible();
  await expect(page.locator('.result-figures-open').first()).toBeVisible();
  await expect.poll(async () => Math.abs((await paneTop(page)) - top)).toBeLessThan(5);
  await expect(page.locator('#research-notebook .notebook-block')).toHaveCount(1);
  await page.goForward();
  await expect(page.locator('.chart-builder')).toBeVisible();
});

test('the Analysis button brings the result back, also after a reload', async ({ page }) => {
  await runAndOpenChart(page);
  await view(page, 'analysis').click();
  await expect(results(page)).toBeVisible();
  await view(page, 'chart').click();
  await expect(results(page)).toHaveCount(0);
  await page.waitForTimeout(1500);
  page.on('dialog', (dialog) => dialog.accept());
  await page.reload();
  await expect(page.locator('.chart-builder')).toBeVisible();
  await view(page, 'analysis').click();
  await expect(results(page)).toBeVisible();
});

test('Back closes an open dialog and stays on the view', async ({ page }) => {
  await page.goto('/');
  await view(page, 'chart').click();
  await expect(page.locator('.chart-builder')).toBeVisible();
  await page.locator('[data-chart-type-browser], .chart-type-button, .chart-type-picker button').first().click();
  await expect(page.locator('dialog[open]')).toHaveCount(1);
  await page.goBack();
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await expect(page.locator('.chart-builder')).toBeVisible();
  await page.goBack();
  await expect(page.locator('.chart-builder')).toHaveCount(0);
});

test('the models an example makes first are no steps of Back', async ({ page }) => {
  await page.goto('/');
  await openAnalysis(page, 'groups');
  await view(page, 'analysis').click();
  const button = page.locator('.analysis-picker-button:visible').first();
  if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
  const panel = page.locator('.analysis-picker-panel:visible').first();
  await panel.getByRole('searchbox').fill('matchWeights');
  await (await foundAnalysis(panel, 'rs:matchWeights')).click();
  const form = page.locator('.generated-form[data-function="matchWeights"]');
  await expect(form).toBeAttached();
  const steps = await page.evaluate(() => history.length);
  await page.locator('.analysis-preset-button:visible').click();
  await page.locator('.analysis-preset-item').first().click();
  await expect(page.locator('#research-notebook .notebook-block')).not.toHaveCount(0, { timeout: 20000 });
  await expect(page.locator('.app-toast[data-tone="success"]').first()).toBeVisible({ timeout: 20000 });
  await expect(form).toBeAttached();
  expect(await page.evaluate(() => history.length)).toBe(steps);
  await page.goBack();
  await expect(form).toHaveCount(0);
  await expect(page.locator('.generated-form')).toHaveCount(0);
});

test('Back closes the settings, the import preview and the report, and stays on the view', async ({ page }) => {
  await page.goto('/');
  await openAnalysis(page, 'groups');
  const run = page.getByRole('button', { name: /Run analysis/ });
  await run.click();
  await expect(page.locator('#research-notebook .notebook-block')).toHaveCount(1);
  const open = {
    '.settings-dialog': () => page.locator('.settings-button').click(),
    '.import-dialog': () => page.locator('input[data-kind="data"]').first().setInputFiles({ name: 'd.csv', mimeType: 'text/csv', buffer: Buffer.from('x,y\n1,2\n3,4\n') }),
    '.report-builder-dialog': () => page.locator('.notebook-report-button').first().click(),
  };
  for (const [name, show] of Object.entries(open)) {
    await show();
    await expect(page.locator(name), name).toBeVisible();
    await page.goBack();
    await expect(page.locator(name), name).toHaveCount(0);
    await expect(run, name).toBeVisible();
  }
});
