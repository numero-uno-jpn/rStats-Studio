import { test, expect } from '@playwright/test';

test('application identity is a keyboard-accessible home entry', async ({ page }) => {
  await page.goto('/rStats-Studio/');
  await page.locator('.analysis-picker-button:visible').first().click();
  await page.locator('.analysis-picker-panel [data-section="descriptives"]').click();
  await expect(page.locator('.page-heading h1')).not.toHaveText('Data worksheet');
  const home = page.getByRole('button', { name: 'Home / project' });
  await expect(home).toBeVisible();
  await home.click();
  await expect(page.locator('.page-heading h1')).toHaveText('Data worksheet');
  await expect(page.locator('.view-switch [data-view="data"]')).toHaveAttribute('aria-current', 'page');
});
