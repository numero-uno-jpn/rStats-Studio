import { test, expect } from '@playwright/test';

const check = (page, name) => page.getByRole('checkbox', { name: new RegExp('^' + name) }).check();

test('data overview: checking cards draws the pairs grid; checking does not open the variable details', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1100 });
  await page.goto('/rStats-Studio/');
  await expect(page.locator('.pairs-grid-hint')).toContainText('Check two or more variables (up to 6)');
  await check(page, 'Age');
  await expect(page.locator('.pairs-grid')).toHaveCount(0);
  await check(page, 'Outcome score');
  const grid = page.locator('.pairs-grid');
  await expect(grid.locator('[role="cell"]')).toHaveCount(4);
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  // Above the diagonal: Pearson's r and p; below it: a scatter plot; on it: histograms.
  const numbers = grid.locator('.pairs-grid-cell--numbers');
  await expect(numbers.locator('dt')).toHaveText(['r', 'p']);
  await expect(numbers.locator('dd').first()).toHaveText(/^-?\d\.\d\d$/);
  await expect(numbers.locator('dl')).toHaveAttribute('title', /Pearson/);
  await expect(grid.locator('.pairs-grid-cell--figure svg[role="img"]')).toHaveAttribute('aria-label', 'Age (years) × Outcome score');
  await expect(grid.locator('.pairs-grid-cell--diagonal svg[role="img"]')).toHaveCount(2);

  // A categorical variable: SMD and Welch's p with a numeric one, boxes below.
  await check(page, 'Treatment group');
  await expect(grid.locator('[role="cell"]')).toHaveCount(9);
  await expect(grid.locator('.pairs-grid-cell--numbers').filter({ hasText: 'SMD' })).toHaveCount(2);
  await expect(grid.locator('.pairs-grid-cell--numbers').filter({ hasText: 'SMD' }).first().locator('dl')).toHaveAttribute('title', /Welch’s t-test/);
  await expect(grid.locator('.pairs-grid-cell--figure[data-kind="box"]')).toHaveCount(2);

  // Up to six; then the rest cannot be checked. The identifier column has no checkbox.
  for (const name of ['Follow-up', 'Event indicator', 'Synthetic ordinal']) await check(page, name);
  await expect(page.locator('.pairs-grid-check')).toHaveCount(6);
  await expect(page.locator('.pairs-grid-hint')).toContainText('Up to 6 variables.');
  await expect(grid.locator('[role="cell"]')).toHaveCount(36);
  await page.locator('.pairs-grid-clear').click();
  await expect(page.locator('.pairs-grid')).toHaveCount(0);
  await expect(page.locator('.pairs-grid-check:checked')).toHaveCount(0);
});

test('data overview: the pairs grid scrolls inside itself on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/rStats-Studio/');
  for (const name of ['Age', 'Outcome score', 'Treatment group']) await check(page, name);
  await expect(page.locator('.pairs-grid [role="cell"]')).toHaveCount(9);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  const scroll = page.locator('.pairs-grid-scroll');
  expect(await scroll.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(true);
});

test('the pairs grid settings: fits, the correlation method and the cell size; one image to copy or save', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 1700, height: 1200 });
  await page.goto('/rStats-Studio/');
  for (const name of ['Age', 'Outcome score']) await check(page, name);
  const grid = page.locator('.pairs-grid');
  await expect(grid.locator('.chart-options')).toBeVisible();
  // Fields for absent figures are not offered (no box plots, no cross table here).
  await expect(grid.locator('#pairs-option-boxPoints')).toHaveCount(0);
  const scatter = grid.locator('.pairs-grid-cell--figure svg');
  const paths = () => scatter.locator('path').count();
  const before = await paths();
  await grid.locator('#pairs-option-trend').check();
  await expect.poll(paths).toBeGreaterThan(before);
  await grid.locator('#pairs-option-method').selectOption('spearman');
  await expect(grid.locator('.pairs-grid-cell--numbers dt').first()).toHaveText('ρ');
  await expect(grid.locator('.pairs-grid-cell--numbers dl')).toHaveAttribute('title', /Spearman/);
  await grid.locator('#pairs-option-cellSize').fill('200');
  await expect(grid.locator('.pairs-grid-cell').first()).toHaveCSS('width', '200px');

  // The whole grid as one PNG (2×): 2 × (16 + 130 + 2 × 200 + 4 + 16) wide, 2 × (16 + 34 + 2 × 200 + 4 + 16) high.
  const download = page.waitForEvent('download');
  await grid.locator('.pairs-grid-png').click();
  const file = await download;
  expect(file.suggestedFilename()).toBe('rstats-studio-pairs.png');
  const bytes = Buffer.concat(await (await file.createReadStream()).toArray());
  expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([2 * 566, 2 * 470]);
  const svgDownload = page.waitForEvent('download');
  await grid.locator('.pairs-grid-svg').click();
  const svg = Buffer.concat(await (await (await svgDownload).createReadStream()).toArray()).toString('utf8');
  expect(svg).toMatch(/<svg[^>]* width="566"/);
  expect(svg).toContain('Outcome score');
  await grid.locator('.pairs-grid-copy').click();
  await expect(page.getByText('Copied the chart as an image.')).toBeVisible();
  expect(await page.evaluate(async () => (await navigator.clipboard.read())[0].types)).toContain('image/png');
});
