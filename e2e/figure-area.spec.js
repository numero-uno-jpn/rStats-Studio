// The figures of a result: their settings on the right, their ratio and their size (docs/UI_SPECIFICATION.ja.md §64).
import { expect, test } from '@playwright/test';

async function run(page, section) {
  await page.goto('/');
  await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  await page.locator(`.analysis-picker-panel [data-section="${section}"]`).first().click();
  await page.locator('.run-button').click();
  await expect(page.locator('.figure-area .plot-chart-host svg[role="img"]').first()).toBeVisible({ timeout: 15000 });
}
const sizeOf = async (svg) => { const { width, height } = (await svg.boundingBox()) ?? { width: 0, height: 0 }; /* being drawn again */ return { width, height, ratio: width / height }; };
const saved = (page) => page.evaluate(() => window.__rStatsStudioTest.project().notebook[0]?.figure ?? {});

test('a figure keeps its ratio on a wide screen, and is resized by its handle with the mouse and the keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1000 });
  await run(page, 'groups');
  const area = page.locator('.result-figures .figure-area');
  const svg = area.locator('.plot-chart-host svg[role="img"]');
  const handle = area.getByRole('slider', { name: 'Size of the figure' });
  await expect.poll(async () => (await sizeOf(svg)).ratio).toBeCloseTo(4 / 3, 1);
  const before = await sizeOf(svg);
  expect(before.width).toBeLessThanOrEqual(561);

  await handle.scrollIntoViewIfNeeded();
  const at = await handle.boundingBox();
  await page.mouse.move(at.x + 12, at.y + 12);
  await page.mouse.down();
  await page.mouse.move(at.x - 108, at.y - 40, { steps: 6 });
  await page.mouse.up();
  // One measurement for all: between two the figure can be drawn again, and has no size.
  let resized;
  await expect.poll(async () => (resized = await sizeOf(svg)).width).toBeCloseTo(before.width - 120, -1);
  expect(resized.ratio).toBeCloseTo(4 / 3, 1);

  const dragged = resized.width;
  await handle.press('ArrowRight');
  await expect.poll(async () => (await sizeOf(svg)).width).toBeCloseTo(dragged + 20, 0);
  await expect.poll(async () => (await saved(page)).looks?.means?.width).toBeCloseTo(dragged + 20, 0);
  await handle.press('Home');
  await expect.poll(async () => (await sizeOf(svg)).width).toBeCloseTo(before.width, 0);
  await expect.poll(async () => (await saved(page)).looks).toBeUndefined();
});

test('the settings are no taller than the figure and scroll by themselves; below it where there is little room', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await run(page, 'groups');
  const area = page.locator('.result-figures .figure-area');
  const settings = area.locator('.figure-area-settings');
  await expect(settings).toBeVisible();
  const box = async (locator) => locator.boundingBox();
  await expect.poll(async () => (await box(settings)).x - ((await box(area.locator('.figure-area-box'))).x + (await box(area.locator('.figure-area-box'))).width)).toBeGreaterThan(0);
  expect((await box(settings)).height).toBeLessThanOrEqual(Math.max(320, (await box(area.locator('.figure-area-box'))).height) + 1);
  expect(await area.locator('.figure-area-scroll').evaluate((element) => element.scrollHeight > element.clientHeight)).toBe(true);

  const toggle = area.locator('.figure-area-toggle');
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await toggle.click();
  await expect(settings).toHaveCount(0);
  await toggle.click();

  await page.setViewportSize({ width: 500, height: 900 });
  await expect.poll(async () => (await box(settings)).y - (await box(area.locator('.figure-area-box'))).y).toBeGreaterThan(100);
  expect((await box(settings)).height).toBeLessThanOrEqual(325);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
});

test('the settings change the figure without a new analysis, and stay with the result and in the report', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await run(page, 'groups');
  const svg = page.locator('.result-figures .plot-chart-host svg[role="img"]');
  const field = (key) => page.locator(`#figure-option-${key}`);
  // What would make the numbers differ from the tables is chosen in the analysis.
  for (const key of ['ciLevel', 'summaryStat', 'facetBy', 'yScale']) await expect(field(key)).toHaveCount(0);
  const revision = await page.evaluate(() => window.__rStatsStudioTest.project().notebook[0].resultRevision);
  await field('yLabel').fill('Score (points)');
  await field('yLabel').press('Enter');
  await expect(svg).toContainText('Score (points)');
  const lines = () => svg.locator('[aria-label="y-grid"] line').count();
  expect(await lines()).toBe(0);
  await field('grid').check();
  await expect.poll(lines).toBeGreaterThan(2);
  await expect.poll(() => saved(page)).toMatchObject({ looks: { means: { options: { yLabel: 'Score (points)', grid: true } } } });
  expect(await page.evaluate(() => window.__rStatsStudioTest.project().notebook[0].resultRevision)).toBe(revision);

  await page.locator('.notebook-report-button').click();
  const kept = page.frameLocator('.report-preview-frame').locator('figure.report-plot').first();
  await expect(kept).toContainText('Score (points)', { timeout: 15000 });
  await page.keyboard.press('Escape');
  await page.locator('.result-figures .chart-options-reset').click();
  await expect(svg).not.toContainText('Score (points)');
});

test('the interval of the means can be the SD or none, without a new analysis; the level is said to belong to the analysis', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await run(page, 'groups');
  const figures = page.locator('.result-figures');
  const svg = figures.locator('.plot-chart-host svg[role="img"]');
  await expect(svg).toContainText('95%');
  await expect(figures.locator('.figure-level-note')).toBeVisible();
  const revision = await page.evaluate(() => window.__rStatsStudioTest.project().notebook[0].resultRevision);
  await page.locator('#figure-option-summaryInterval').selectOption('sd');
  await expect(svg).toContainText('SD');
  await expect(figures.locator('.figure-level-note')).toHaveCount(0);
  await page.locator('#figure-option-summaryInterval').selectOption('none');
  await expect(svg).not.toContainText(/SD|95%/);
  await expect.poll(() => saved(page)).toMatchObject({ looks: { means: { options: { summaryInterval: 'none' } } } });
  expect(await page.evaluate(() => window.__rStatsStudioTest.project().notebook[0].resultRevision)).toBe(revision);
});

test('the survival curves take the palette, the range of an axis and the size of the text', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await run(page, 'survival');
  const svg = page.locator('.survival-plot-host svg[role="img"]');
  const field = (key) => page.locator(`#survival-curve-option-${key}`);
  const strokes = () => svg.locator('[aria-label="line"] path').first().getAttribute('stroke');
  const before = await strokes();
  await field('palette').selectOption('okabeIto');
  await expect.poll(strokes).not.toBe(before);
  await page.locator('.survival-risk-place select').selectOption('below');
  await field('fontSize').fill('16');
  await expect.poll(() => svg.locator('.risk-number').count()).toBeGreaterThan(0);
  await expect.poll(() => svg.evaluate((element) => getComputedStyle(element).fontSize)).toBe('16px');
  await field('yMin').fill('0.5');
  // The figure is drawn again meanwhile, for the size of the text: what is typed stays.
  await page.waitForTimeout(600);
  await expect(field('yMin')).toHaveValue('0.5');
  await field('yMin').press('Enter');
  await field('yMax').fill('1');
  await field('yMax').press('Enter');
  await expect(svg.locator('[aria-label="y-axis tick label"]')).not.toContainText(/(^|[^0-9])20%/);
});

test('a group of figures has one handle and one set of settings, and only the first figure of a result starts with its settings open', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1000 });
  await run(page, 'regression');
  const group = page.locator('[data-figure-area="diagnostics"]');
  const charts = group.locator('.plot-chart-host svg[role="img"]');
  await expect(charts).toHaveCount(4, { timeout: 15000 });
  await expect(group.getByRole('slider')).toHaveCount(1);
  await expect(page.locator('.figure-area-settings')).toHaveCount(1);
  await expect(page.locator('.figure-area').first().locator('.figure-area-settings')).toBeVisible();

  await group.getByRole('slider').press('ArrowLeft');
  await expect.poll(async () => (await charts.evaluateAll((all) => [...new Set(all.map((svg) => Math.round(svg.getBoundingClientRect().width)))])).join()).toBe('320');
  await expect.poll(async () => (await sizeOf(charts.first())).ratio).toBeCloseTo(4 / 3, 1);
  await group.locator('.figure-area-toggle').click();
  await group.locator('#diagnostics-option-grid').check();
  await expect.poll(() => group.locator('[aria-label="y-grid"]').count()).toBe(4);
  // Drawn in the colour of the text: no palette is offered, nor names, which differ between the figures.
  for (const key of ['palette', 'xLabel']) await expect(group.locator(`#diagnostics-option-${key}`)).toHaveCount(0);
});
