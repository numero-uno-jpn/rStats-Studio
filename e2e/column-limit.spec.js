import { test, expect } from '@playwright/test';

const wide = (n) => [Array.from({ length: n }, (_, i) => `v${i + 1}`).join(','), Array(n).fill(1).join(','), Array(n).fill(2).join(',')].join('\n');
const choose = (page, name, csv) => page.locator('input[data-kind="data"]').setInputFiles({ name, mimeType: 'text/csv', buffer: Buffer.from(csv) });

test('a table with more than 5,000 columns is not imported, and the preview says why', async ({ page }) => {
  await page.goto('/');
  await choose(page, 'wide.csv', wide(5001));
  const dialog = page.locator('.import-dialog');
  await expect(dialog.getByRole('alert')).toHaveText('This table has 5,001 columns. rStats Studio takes up to 5,000: keep only the columns you need.', { timeout: 20000 });
  await expect(dialog.getByRole('button', { name: 'Import data' })).toBeDisabled();
  await dialog.getByRole('button', { name: 'Cancel' }).last().click();
  await expect(dialog).toHaveCount(0);

  await choose(page, 'few.csv', wide(3));
  await expect(dialog.getByRole('button', { name: 'Import data' })).toBeEnabled();
  await expect(dialog.getByRole('alert')).toHaveCount(0);
});

test('rearranging does not make a table with more than 5,000 columns', async ({ page }) => {
  await page.goto('/');
  // Each combination of the three columns gives a column of its own: 20 × 19 × 14.
  const rows = Array.from({ length: 5320 }, (_, i) => `p1,a${i % 20},b${Math.floor(i / 20) % 19},c${Math.floor(i / 380)},${i % 7}`);
  await choose(page, 'long.csv', ['id,place,visit,test,value', ...rows].join('\n'));
  await page.locator('.import-dialog').getByRole('button', { name: 'Import data' }).click();
  await expect(page.locator('.data-overview')).toBeVisible();
  await page.evaluate(() => document.querySelector('.data-menu-button').click());
  await page.getByText('Rearrange the data').first().click();
  const dialog = page.locator('dialog[open]');
  await dialog.locator('[data-op="wider"], [data-operation="wider"]').first().click();
  for (const [field, name] of [['ids', 'id'], ['names', 'place'], ['names', 'visit'], ['names', 'test'], ['values', 'value']]) await dialog.locator(`#reshape-wide-${field}`).getByRole('checkbox', { name: new RegExp(`^${name}`) }).check();
  await expect(dialog.locator('#reshape-hint')).toContainText('takes up to 5,000', { timeout: 20000 });
  await expect(dialog.locator('.transform-submit')).toBeDisabled();
});
