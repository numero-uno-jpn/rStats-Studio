import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';
import { pickColumn } from './helpers/pick-column.js';

// The data are what the file and the user mean: dates and times of Excel, the letters NA, rows, and pairs that stay the same.
const project = (page) => page.evaluate(() => window.__rStatsStudioTest.project());
const column = async (page, name) => (await project(page)).dataset.rows.map((row) => row[name]);
async function choose(page, name, buffer) {
  await page.goto('/rStats-Studio/');
  await page.locator('input[data-kind="data"]').setInputFiles({ name, mimeType: 'application/octet-stream', buffer });
  await expect(page.locator('.import-dialog')).toBeVisible();
}
async function confirm(page) {
  await page.locator('.import-dialog button').last().click();
  await expect(page.locator('.import-dialog')).toHaveCount(0);
}

test('Excel: dates among text and columns of times are read as they are shown', async ({ page }) => {
  await choose(page, 'dates.xlsx', Buffer.from(readFileSync(new URL('../tests/fixtures/reader/dates.xlsx.base64', import.meta.url), 'utf8'), 'base64'));
  await confirm(page);
  expect(await column(page, 'mixdate')).toEqual(['2024-01-06', '不明', null, '45']);
  expect(await column(page, 'dur')).toEqual(['26:15:00', '30:00:00', null, '48:00:00']);
  await expect(page.locator('.worksheet-host tbody')).toContainText('26:15:00');
});

test('NA in a column of text: the import says it was read as missing, and reads it as text when asked', async ({ page }) => {
  await choose(page, 'sites.csv', Buffer.from('id,region,x\n1,NA,1\n2,EU,NA\n3,NA,3\n'));
  const dialog = page.locator('.import-dialog');
  await expect(dialog.locator('.import-warnings')).toContainText('2 cells (region)');
  const keep = dialog.locator('[data-import="na-text"]');
  await expect(keep).not.toBeChecked();
  await keep.check();
  await expect(dialog.locator('.import-warnings')).toContainText('was read as text');
  await keep.uncheck();
  await expect(dialog.locator('.import-warnings')).toContainText('missing value');
  await keep.check();
  await expect(dialog.locator('.import-warnings')).toContainText('was read as text');
  await confirm(page);
  expect(await column(page, 'region')).toEqual(['NA', 'EU', 'NA']);
  expect(await column(page, 'x')).toEqual([1, null, 3]);
});

test('Enter in the last row adds no empty row; the menu does', async ({ page }) => {
  await page.goto('/rStats-Studio/');
  await page.locator('.worksheet-host tbody tr').first().waitFor();
  const { length } = (await project(page)).dataset.rows;
  const last = page.locator(`.worksheet-host tbody td[data-x="2"][data-y="${length - 1}"]`);
  await last.scrollIntoViewIfNeeded();
  await last.click();
  await page.keyboard.type('44');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Enter');
  await expect(last).toHaveText('44');
  await page.waitForTimeout(400);
  expect((await project(page)).dataset.rows).toHaveLength(length);
  await page.locator('.data-menu-button').click();
  await page.locator('[data-action="add-row"]').click();
  await expect.poll(async () => (await project(page)).dataset.rows.length).toBe(length + 1);
});

test('matching with partners at the same distance gives the same pairs every time, and says that it drew', async ({ page }) => {
  await choose(page, 'match.csv', Buffer.from('arm,score\n1,50\n1,60\n1,70\n0,50\n0,50\n0,60\n0,60\n0,70\n0,71\n'));
  await confirm(page);
  await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  const picker = page.locator('.analysis-picker-button:visible').first();
  if ((await picker.getAttribute('aria-expanded')) !== 'true') await picker.click();
  const panel = page.locator('.analysis-picker-panel:visible').first();
  await panel.getByRole('searchbox').fill('Nearest-neighbor matching');
  await panel.locator('[data-section="rs:match"]').click();
  await pickColumn(page, 'generated-tr', 'arm');
  await pickColumn(page, 'generated-x', 'score');
  const pairs = new Set();
  for (let run = 1; run <= 6; run += 1) {
    await page.locator('.run-button:visible').click();
    await expect.poll(async () => (await project(page)).notebook.filter(({ status }) => status === 'latest').length).toBe(run);
    pairs.add(JSON.stringify((await project(page)).notebook.at(-1).result.values.indexControl));
  }
  expect(pairs.size).toBe(1);
  await expect(page.locator('.result-note:visible')).toContainText('drawn at random');
});

test('a Korean file: read as Korean on the Korean screen, offered for choice on the English one', async ({ page }) => {
  const file = Buffer.from('wMy4pyzB9r+qCrHowLrB1iy8rb/vCg==', 'base64'); // 이름,지역 / 김은주,서울 (EUC-KR)
  const dialog = page.locator('.import-dialog');
  const choice = dialog.locator('[data-import="encoding"]');
  await choose(page, 'names.csv', file);
  await expect(dialog.locator('.preview-table')).not.toContainText('김은주');
  await choice.selectOption('euc-kr');
  await expect(dialog.locator('.preview-table')).toContainText('김은주');
  await expect(choice).toHaveValue('euc-kr');
  await page.evaluate(() => localStorage.setItem('rStatsStudioLocale', 'ko'));
  await choose(page, 'names.csv', file);
  await expect(dialog.locator('.preview-table')).toContainText('김은주');
  await expect(choice).toHaveCount(0);
  await expect(dialog.locator('.import-warnings')).toHaveCount(0);
});

test('Excel: dates in a column of numbers are named by their cells', async ({ page }) => {
  await choose(page, 'dates.xlsx', Buffer.from(readFileSync(new URL('../tests/fixtures/reader/dates.xlsx.base64', import.meta.url), 'utf8'), 'base64'));
  await expect(page.locator('.import-warnings').first()).toContainText('cells E4, E6');
  await expect(page.locator('.import-dialog')).not.toContainText('Expecting numeric');
});
