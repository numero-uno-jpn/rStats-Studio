import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { load } from 'js-yaml';

async function dataMenu(page, name) {
  await page.getByRole('button', { name: 'Data menu' }).click();
  await page.getByRole('menuitem', { name, exact: true }).click();
}

test('closing the data leaves the ways to bring data in, and Undo brings the data back', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.worksheet-host')).toBeVisible();
  await dataMenu(page, 'Close the data');
  const pane = page.locator('#left-panel-data');
  await expect(page.locator('.worksheet-host')).toHaveCount(0);
  for (const name of ['Import data…', 'Paste and import…', 'Open sample data…']) await expect(pane.getByRole('button', { name })).toBeVisible();
  for (const view of ['overview', 'chart', 'table-one']) {
    await page.locator(`[data-view="${view}"]`).click();
    await expect(page.locator('.data-centre .no-data')).toBeVisible();
  }
  await page.getByRole('button', { name: 'Undo' }).last().click();
  await expect(page.locator('.worksheet-host')).toBeVisible();
  await expect(page.locator('.no-data')).toHaveCount(0);
});

test('the text export says what each format does not save', async ({ page }) => {
  await page.goto('/');
  await dataMenu(page, 'Export to a text file…');
  const dialog = page.getByRole('dialog', { name: 'Export the data to a text file' });
  await expect(dialog.locator('.text-export-lost')).toContainText('Data types and measurement levels');
  for (const format of ['json', 'yaml']) {
    if (!(await dialog.isVisible())) await dataMenu(page, 'Export to a text file…');
    await dialog.getByRole('radio', { name: new RegExp(`^${format}`, 'i') }).check();
    await expect(dialog.locator('.text-export-lost')).toHaveCount(0);
    const [download] = await Promise.all([page.waitForEvent('download'), dialog.getByRole('button', { name: 'Export' }).click()]);
    expect(download.suggestedFilename()).toBe(`rstats-studio-data.${format}`);
    const text = await readFile(await download.path(), 'utf8');
    const { columns, rows } = format === 'json' ? JSON.parse(text) : load(text);
    expect(columns.find(({ name }) => name === 'Severity')).toMatchObject({ measurementLevel: 'ordinal', levels: ['Low', 'Medium', 'High'] });
    expect(rows).toHaveLength(24);
    // The same file is opened again, with the information on its columns.
    await page.locator('.data-menu-file').setInputFiles({ name: `again.${format}`, mimeType: 'text/plain', buffer: Buffer.from(text) });
    await expect(page.locator('.import-dialog')).toContainText('Outcome score');
    await page.locator('.import-dialog').getByRole('button', { name: 'Import data' }).click();
    await expect(page.locator('.import-dialog')).toHaveCount(0);
    await expect(page.locator('.analysis-worksheet-heading')).toContainText('24 rows · 7 Variables');
  }
});
