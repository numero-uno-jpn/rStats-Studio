import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

// The page at the old address (moved/index.html), served here from the address of the app: it sees the same storage.

const ADDRESS = '/moved-page';
const serve = (page) => page.route('**' + ADDRESS, (route) => route.fulfill({ contentType: 'text/html', body: readFileSync('moved/index.html', 'utf8') }));

test('the work saved at the old address can be saved as a file and opened in the app', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Work menu' }).click();
  await page.getByRole('menu', { name: 'Work menu' }).getByRole('menuitem', { name: 'Save in this browser', exact: true }).click();
  await expect(page.locator('.work-menu-status')).toContainText(/Saved/);
  const rows = await page.evaluate(() => window.__rStatsStudioTest.project().dataset.rows);

  await serve(page);
  await page.goto(ADDRESS);
  await expect(page.getByRole('link')).toHaveAttribute('href', 'https://rstats-studio.emuyn.net/');
  await expect(page.locator('#works li')).toHaveCount(1);
  const started = page.waitForEvent('download');
  await page.getByRole('button', { name: /^Save as a file/ }).click();
  const file = await started;
  expect(file.suggestedFilename()).toMatch(/\.rstatsproj$/);
  await expect(page.locator('#failed')).toBeHidden();
  const buffer = readFileSync(await file.path());

  // At the new address the browser holds nothing yet.
  const other = await page.context().browser().newContext();
  const app = await other.newPage();
  await app.goto('/');
  await app.locator('input.work-menu-file').setInputFiles({ name: 'moved.rstatsproj', mimeType: 'application/json', buffer });
  await expect(app.locator('.analysis-worksheet-heading')).toContainText(`${rows.length} rows`);
  await expect.poll(() => app.evaluate(() => window.__rStatsStudioTest.project().dataset.rows)).toEqual(rows);
  await other.close();
});

test('without saved work it shows only the new address, and creates no database', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('rStatsStudioLocale', 'ja'));
  await serve(page);
  await page.goto(ADDRESS);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('rStats Studio は移転しました');
  await page.waitForTimeout(500);
  await expect(page.locator('#works')).toBeHidden();
  await expect(page.locator('#failed')).toBeHidden();
  expect(await page.evaluate(async () => (await indexedDB.databases()).map(({ name }) => name))).toEqual([]);
});
