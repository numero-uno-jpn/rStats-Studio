import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';

// The figures below the tables of a result (docs/UI_SPECIFICATION.ja.md §42).
const figures = (page) => page.locator('.result-figures');
const ready = async (page) => {
  await expect(figures(page).locator('svg[role="img"], figure svg, svg').first()).toBeVisible({ timeout: 15000 });
  await expect(page.locator('[data-figure-loading="true"]')).toHaveCount(0);
};
async function run(page, section) {
  await page.goto('/');
  await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  await page.locator(`.analysis-picker-panel [data-section="${section}"]`).first().click();
  await page.locator('.run-button').click();
  await ready(page);
}

test('a t-test shows its means at once; another figure and the p-value are chosen and kept with the result', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await run(page, 'groups');
  const choice = (id) => page.locator(`[data-figure-choice="${id}"]`);
  await expect(choice('means')).toHaveAttribute('aria-pressed', 'true');
  await expect(figures(page)).not.toContainText('p < 0.001');
  await choice('box').click();
  await page.locator('[data-figure-significance]').selectOption('p');
  await expect(figures(page)).toContainText(/p\s*<\s*0\.001/);
  for (const id of ['histogram', 'qq', 'box']) { await choice(id).click(); await ready(page); }

  // The report has the chosen figure.
  await page.locator('.notebook-report-button').click();
  const kept = page.frameLocator('.report-preview-frame').locator('figure.report-plot');
  await expect(kept.first()).toBeVisible({ timeout: 15000 });
  await expect(kept.first()).toContainText('Box plot');
  await page.keyboard.press('Escape');
  expect(errors).toEqual([]);
});

test('a saved report says when another figure of the result was chosen since, and takes it', async ({ page }) => {
  await run(page, 'groups');
  const dialog = page.locator('.report-builder-dialog');
  const kept = page.frameLocator('.report-preview-frame').locator('figure.report-plot').first();
  await page.locator('.notebook-report-button').click();
  await expect(kept).toBeVisible({ timeout: 15000 });
  await expect(page.locator('.report-section-changed')).toHaveCount(0);
  await dialog.getByRole('button', { name: 'Save report' }).click();
  await page.keyboard.press('Escape');
  await page.locator('[data-figure-choice="box"]').click();
  await ready(page);
  await page.locator('.notebook-report-button').click();
  await expect(kept).not.toContainText('Box plot');
  await expect(page.locator('.report-section-changed')).toHaveCount(1);
  await page.locator('.report-section-toggle').click();
  await page.locator('.report-source-changed button').click();
  await expect(kept).toContainText('Box plot', { timeout: 15000 });
  await expect(page.locator('.report-source-changed')).toHaveCount(0);
});

test('a figure opens in the chart builder with its columns', async ({ page }) => {
  await run(page, 'groups');
  await page.locator('.result-figures-open').click();
  await expect(page.locator('.chart-builder').first()).toBeVisible();
  await expect(page.locator('.chart-builder svg').first()).toBeVisible({ timeout: 15000 });
});

test('typed counts have the figures of a contingency table, and keep the chosen one while the counts change', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('tab', { name: 'Direct input' }).click();
  const cell = (i, j) => page.locator(`[data-cell="${i}:${j}"]`);
  for (const [i, row] of [[12, 10], [3, 12]].entries()) for (const [j, value] of row.entries()) await cell(i, j).fill(String(value));
  await ready(page);
  await page.locator('[data-figure-choice="ratios"]').click();
  await expect(figures(page)).toContainText('4.80 [1.05, 21.9]');
  await cell(1, 0).fill('4');
  await expect(figures(page)).not.toContainText('4.80 [1.05, 21.9]');
  await expect(page.locator('[data-figure-choice="ratios"]')).toHaveAttribute('aria-pressed', 'true');
});

for (const section of ['groups', 'one-sample', 'descriptives', 'correlation', 'regression', 'glm']) {
  test(`${section}: every figure is drawn`, async ({ page }) => {
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await run(page, section);
    for (const button of await page.locator('[data-figure-choice]').all()) { await button.click(); await ready(page); await expect(figures(page).locator('p[role="status"]')).toHaveCount(0); }
    expect(errors).toEqual([]);
  });
}

test('a sample size typed in a generated form has its power curve, without any data', async ({ page }) => {
  await page.goto('/');
  await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  const panel = page.locator('.analysis-picker-panel:visible').first();
  if (!(await panel.count())) await page.locator('.analysis-picker-button:visible').first().click();
  await panel.getByRole('searchbox').fill('pwrTTest');
  await panel.locator('[data-section="rs:pwrTTest"]').click();
  await page.getByRole('button', { name: 'Load example' }).click();
  await page.locator('.analysis-preset-item').first().click();
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await ready(page);
  await expect(figures(page)).toHaveAttribute('data-figure', 'powerCurve');
  await expect(figures(page)).toContainText('63.77');
});

test('another chart for the result opens in the chart tool with its columns', async ({ page }) => {
  await run(page, 'groups');
  await page.locator('[data-related-chart="ridgeline"]').click();
  await expect(page.locator('.chart-builder svg').first()).toBeVisible({ timeout: 15000 });
  // Seen from the top, not from where the result was read.
  await expect(page.locator('#chart-builder-title')).toBeInViewport();
  await expect(page.locator('#chart-x')).toHaveAttribute('data-value', /./);
  await expect(page.locator('#chart-group')).toHaveAttribute('data-value', /./);
});

test('a figure is saved at its printed size, with its resolution and a caption to start from', async ({ page }) => {
  await run(page, 'groups');
  await page.locator('.result-figure-chart').first().locator('xpath=ancestor::*[contains(@class,"plot-chart")][1]').locator('.plot-chart-menu-button').click();
  await page.locator('.plot-chart-menu:visible [data-action="print"]').click();
  const dialog = page.locator('.figure-save');
  await expect(dialog.locator('.figure-save-preview img')).toBeVisible({ timeout: 15000 });
  const heightOf = async () => (await dialog.boundingBox()).height;
  const before = await heightOf();
  await dialog.locator('[data-figure-width]').selectOption('85');
  await expect(dialog.locator('.figure-save-size')).toContainText('1,004');
  const bytesOf = async (kind) => {
    const [download] = await Promise.all([page.waitForEvent('download'), dialog.locator(`[data-figure-save="${kind}"]`).click()]);
    return readFile(await download.path());
  };
  const png = await bytesOf('png');
  expect(Math.abs(png.readUInt32BE(16) - 1004)).toBeLessThanOrEqual(1);
  expect(png.toString('latin1', 37, 41)).toBe('pHYs');
  expect(Math.abs(png.readUInt32BE(41) - 11811)).toBeLessThanOrEqual(12);
  const svg = (await bytesOf('svg')).toString('utf8');
  expect(svg).toMatch(/^<svg[^>]* width="85mm"/);
  expect(svg).toMatch(/^<svg[^>]* viewBox="0 0 /);
  await expect(dialog.locator('textarea')).not.toHaveValue('');
  // A size that cannot be saved says so, and the dialog keeps its height.
  await dialog.locator('[data-figure-width]').selectOption('custom');
  await dialog.locator('[data-figure-custom-width]').fill('10');
  await expect(dialog.locator('.figure-save-size')).toHaveClass(/is-problem/);
  expect(await heightOf()).toBe(before);
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
});
