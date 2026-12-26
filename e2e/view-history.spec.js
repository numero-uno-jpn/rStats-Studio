import { test, expect } from '@playwright/test';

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
  await openAnalysis(page, 'ttests');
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
