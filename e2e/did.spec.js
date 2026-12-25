import { test, expect } from '@playwright/test';

// Difference in differences: the start of the treatment is chosen from the times in the data, and the result has its tables and figures.
let errors;
test.beforeEach(async ({ page }) => {
  errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/rStats-Studio/');
  const button = page.locator('.analysis-picker-button:visible').first();
  if (!(await button.count())) await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
  await page.locator('.analysis-picker-panel:visible').first().locator('[data-section="did"]').first().click();
  await page.getByRole('button', { name: 'Load example' }).click();
  await page.locator('[data-preset="did-programme"]').click();
  await expect(page.locator('.app-toast[data-tone="success"]')).toContainText('and the example settings');
});
test.afterEach(() => { expect(errors).toEqual([]); });

const run = (page) => page.getByRole('button', { name: /Run analysis/ }).click();
const table = (page, id) => page.locator(`.result-figure-table[data-table="${id}"]`);

test('the effect, the course over time and the groups before the start', async ({ page }) => {
  await expect(page.locator('#did-start')).toHaveValue('2023');
  await expect(page.locator('#did-start option')).toHaveText(['2021', '2022', '2023', '2024']);
  await run(page);
  await expect(table(page, 'effect')).toContainText('−0.3776');
  await expect(table(page, 'effect')).toContainText('8 treated, 8 control');
  await expect(table(page, 'events').locator('tbody tr')).toHaveCount(6);
  await expect(table(page, 'baseline').locator('tbody tr')).toHaveCount(3);
  await page.getByRole('button', { name: 'Difference at each time' }).click();
  await expect(page.getByText(/Compared with 2022/).first()).toBeVisible();
});

test('another column of times asks for the start again, and a missing start is said', async ({ page }) => {
  await page.locator('#did-start').selectOption('2021');
  await run(page);
  await expect(table(page, 'effect')).toContainText('year: 2021');
  await page.locator('#did-time').click();
  await page.locator('#did-time-listbox [role="option"]').filter({ hasText: 'sex' }).click();
  // Two times: the second one is the only possible start.
  await expect(page.locator('#did-start')).toHaveValue('male');
});
