import { expect, test } from '@playwright/test';

// More rows than a function takes arguments (about 124,000 in Chrome): the library of the grid failed here, and an edit
// stayed in the grid without reaching the data.
test('a table of 130,000 rows: an edited cell reaches the data, and a row can be put between others', async ({ page }) => {
  test.setTimeout(120_000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await page.locator('.jss_worksheet tbody td').first().waitFor();
  const csv = 'a,b\n' + Array.from({ length: 130_000 }, (_, i) => `${i + 1},${(i * 7919) % 1000}`).join('\n');
  await page.locator('input[data-kind="data"]').setInputFiles({ name: 'long.csv', mimeType: 'text/csv', buffer: Buffer.from(csv) });
  await page.getByRole('dialog').getByRole('button', { name: /import/i }).last().click();
  const cell = (row, column) => page.locator(`.jss_worksheet tbody td[data-x="${column}"][data-y="${row}"]`);
  await expect(cell(1, 2)).toHaveText('919', { timeout: 60_000 });

  await cell(1, 2).dblclick();
  await page.keyboard.press('Control+A');
  await page.keyboard.type('5');
  await page.keyboard.press('Enter');
  await expect(cell(1, 2)).toHaveText('5');
  // The grid is drawn again from the data here: the 5 is in them.
  await cell(1, 2).click({ button: 'right' });
  await page.getByText('Insert row above', { exact: true }).click();
  await expect(cell(2, 2)).toHaveText('5', { timeout: 60_000 });
  await expect(cell(1, 2)).toHaveText('');
  await expect(cell(3, 1)).toHaveText('3');
  await expect(page.locator('body')).toContainText(/130,?001 rows/);
  expect(errors).toEqual([]);
});
