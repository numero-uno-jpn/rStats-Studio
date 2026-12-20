import { test, expect } from '@playwright/test';

test('application identity is a keyboard-accessible home entry', async ({ page }) => {
  await page.goto('/rStats-Studio/');
  // The analysis picker shows in the "Analysis" view: switch to it first.
  if (!(await page.locator('.analysis-picker-button:visible').count())) await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  const picker = page.locator('.analysis-picker-button:visible').first();
  if ((await picker.getAttribute('aria-expanded')) !== 'true') await picker.click();
  await page.locator('.analysis-picker-panel [data-section="descriptives"]').click();
  await expect(page.locator('.page-heading h1')).not.toHaveText('Data overview');
  const home = page.getByRole('button', { name: 'Home / project' });
  await expect(home).toBeVisible();
  await home.click();
  // Home shows the data overview in the centre.
  await expect(page.locator('.page-heading h1')).toHaveText('Data overview');
  await expect(page.locator('.data-overview')).toBeVisible();
});
