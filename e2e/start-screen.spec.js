import { expect, test } from '@playwright/test';

const file = { name: 'bp.csv', mimeType: 'text/csv', buffer: Buffer.from('g,bp\nA,120\nB,not measured\nA,130\nB,125.5\n') };

test('the first screen shows how to begin until it is closed', async ({ page }) => {
  await page.goto('/');
  const guide = page.locator('.start-guide');
  await expect(guide).toContainText('do not leave this browser');
  await guide.locator('[data-start="paste"]').click();
  await expect(page.locator('dialog[open]')).toBeVisible();
  await page.keyboard.press('Escape');
  await guide.getByRole('button', { name: 'Close this guide' }).click();
  await expect(guide).toHaveCount(0);
  await page.reload();
  await expect(page.locator('.column-overview')).toBeVisible();
  await expect(guide).toHaveCount(0);
});

test('it goes away with data, and a new tab offers the work saved last', async ({ page, context }) => {
  await page.goto('/');
  const guide = page.locator('.start-guide');
  await expect(guide).toBeVisible();
  await page.locator('input[type=file]').first().setInputFiles(file);
  await page.locator('.import-dialog .button-primary').last().click();
  await expect(guide).toHaveCount(0);
  await page.locator('.work-menu-button').click();
  await page.locator('[data-action="save"]').click();
  await expect(page.locator('.work-menu-status')).toContainText('Saved');
  const other = await context.newPage();
  await other.goto('/');
  const again = other.locator('.start-guide');
  await expect(again).toContainText('Your last work');
  await expect(again.locator('[data-start="file"]')).toHaveCount(0);
  await again.locator('[data-start="resume"]').click();
  await expect(again).toHaveCount(0);
  await expect.poll(() => other.evaluate(() => window.__rStatsStudioTest.project().dataset.rows.length)).toBe(4);
});

test('a type that does not fit: the list goes back, the reason is under it, and numbers can be made of the rest', async ({ page }) => {
  await page.goto('/');
  await page.locator('input[type=file]').first().setInputFiles(file);
  await page.locator('.import-dialog .button-primary').last().click();
  await page.locator('.column-overview').getByRole('button', { name: /bp/ }).first().click();
  const dialog = page.locator('dialog.variable-inspector[open]');
  const type = dialog.locator('select').filter({ has: page.locator('option[value="factor"]') });
  await type.selectOption('integer');
  await expect(type).toHaveValue('text');
  await expect(dialog.getByRole('alert')).toContainText('2 (not measured, 125.5)');
  await dialog.getByRole('button', { name: /Make it numbers/ }).click();
  await expect(type).toHaveValue('number');
  await expect(dialog.getByRole('alert')).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => window.__rStatsStudioTest.project().dataset.rows.map(({ bp }) => bp))).toEqual([120, null, 130, 125.5]);
});
