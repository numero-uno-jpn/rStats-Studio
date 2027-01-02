import { existsSync } from 'node:fs';
import { test, expect } from '@playwright/test';

// The shared chart component (components/PlotChart.vue), checked on the Bland–Altman plot.

async function selectAnalysis(page, section) {
  // The analysis picker shows in the "Analysis" view: switch to it first.
  if (!(await page.locator('.analysis-picker-button:visible').count())) await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  const button = page.locator('.analysis-picker-button:visible').first();
  if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
  await page.locator('.analysis-picker-panel:visible').first().locator('[data-section="' + section + '"]').click();
}

async function blandAltmanChart(page) {
  await page.goto('/');
  await selectAnalysis(page, 'bland-altman');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  const host = page.locator('.bland-altman-plot-host');
  await expect(host).toHaveAttribute('data-rendered', 'true', { timeout: 15000 });
  return { host, chart: page.locator('.bland-altman-results .plot-chart') };
}

const background = (host) => host.locator('svg[role="img"]').evaluate((svg) => getComputedStyle(svg).backgroundColor);

test('the chart follows the theme and is labelled', async ({ page }) => {
  const { host } = await blandAltmanChart(page);
  await expect(host.locator('svg[role="img"]')).toHaveAttribute('aria-label', 'Bland–Altman plot');
  expect(await background(host)).toBe('rgb(255, 255, 255)');
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
  await expect.poll(() => background(host)).toBe('rgb(15, 23, 42)');
});

test('the chart is redrawn when its pane gets wider', async ({ page }) => {
  const { host } = await blandAltmanChart(page);
  const widthOf = () => host.locator('svg[role="img"]').evaluate((svg) => Number(svg.getAttribute('width')));
  const before = await widthOf();
  await page.getByRole('button', { name: 'Expand analysis area' }).click();
  await expect.poll(widthOf).toBeGreaterThan(before);
});

test('chart menu: keyboard, saving as SVG, editing and the data table', async ({ page }) => {
  const { chart } = await blandAltmanChart(page);
  const menuButton = chart.getByRole('button', { name: 'Chart options: Bland–Altman plot' });
  await menuButton.focus();
  await page.keyboard.press('Enter');
  const menu = page.getByRole('menu', { name: 'Chart options' });
  await expect(menu.getByRole('menuitem').first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(menuButton).toBeFocused();

  await menuButton.click();
  const download = page.waitForEvent('download');
  await menu.getByRole('menuitem', { name: 'Save as SVG' }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe('bland-altman.svg');
  const svg = await (await file.createReadStream()).toArray().then((chunks) => Buffer.concat(chunks).toString('utf8'));
  expect(svg).toContain('<svg');
  expect(svg).toContain('Mean difference');

  await menuButton.click();
  await menu.getByRole('menuitem', { name: 'Edit' }).click();
  await expect(page.locator('.figure-editor-svg')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.figure-editor')).toHaveCount(0);
  await expect(menuButton).toBeFocused();

  await menuButton.click();
  await menu.getByRole('menuitem', { name: 'Show data as a table' }).click();
  await expect(chart.locator('.plot-chart-table tbody tr')).toHaveCount(24);
  await menuButton.click();
  await menu.getByRole('menuitem', { name: 'Hide the data table' }).click();
  await expect(chart.locator('.plot-chart-table')).toHaveCount(0);
});

test('a report gets the figures as drawn in the app, in the standard colours', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
  await selectAnalysis(page, 'survival');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.survival-plot-host')).toHaveAttribute('data-rendered', 'true', { timeout: 15000 });
  await page.locator('.notebook-report-button').click();
  const preview = page.frameLocator('.report-preview-frame');
  const figure = preview.locator('figure.report-plot').first();
  await expect(figure.locator('figcaption')).toHaveText('Kaplan–Meier survival curve', { timeout: 20000 });
  await expect(figure.locator('svg[role="img"]')).toHaveAttribute('aria-label', 'Kaplan–Meier survival curve');
  // Standard colours whatever the screen shows: the chart background is white.
  expect(await figure.locator('svg[role="img"]').evaluate((svg) => svg.style.background || getComputedStyle(svg).backgroundColor)).toMatch(/255, 255, 255|#fff/i);
});

// Firefox counts the buttons beside the confidence level in the least width of the row. CI has only Chromium: skipped there.
for (const name of ['chromium', 'firefox', 'webkit']) test(`the chart settings stay inside their pane in ${name}`, async ({ playwright, baseURL }) => {
  test.skip(!existsSync(playwright[name].executablePath()), `${name} is not installed`);
  const browser = await playwright[name].launch();
  try {
    for (const width of [1440, 1100]) {
      const page = await browser.newPage({ viewport: { width, height: 860 }, locale: 'de-DE' });
      await page.goto(baseURL);
      await page.locator('.centre-view-switch [data-view="chart"]:visible').first().click();
      await page.locator('.chart-type-picker-button:visible, #centre-nav-picker button:visible').first().click();
      await page.locator('[data-section="scatter"]:visible').first().click();
      const settings = page.locator('.chart-options');
      await expect(settings).toBeVisible();
      await settings.locator('details').evaluateAll((all) => all.forEach((details) => { details.open = true; }));
      await page.locator('#chart-option-trend').check();
      await expect(page.locator('#chart-option-bandLevel')).toBeVisible();
      await expect.poll(() => settings.evaluate((pane) => pane.scrollWidth - pane.clientWidth)).toBe(0);
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBe(0);
      await page.close();
    }
  } finally { await browser.close(); }
});
