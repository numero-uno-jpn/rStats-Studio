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
