import { expect, test } from '@playwright/test';

const CSV = '患者番号,年齢 (歳),前,後,前-後\n1,30,5,6,1\n2,70,4,3,1\n3,,7,9,2\n4,52,6,8,2\n';
async function load(page) {
  await page.addInitScript(() => localStorage.setItem('rStatsStudioLocale', 'ja'));
  await page.goto('/');
  await page.locator('input[data-kind="data"]').first().setInputFiles({ name: 'f.csv', mimeType: 'text/csv', buffer: Buffer.from(CSV) });
  await page.locator('.import-dialog').getByRole('button', { name: /取り込|読み込/ }).last().click();
  await expect(page.locator('.import-dialog')).toHaveCount(0);
}
const input = (page) => page.locator('#analysis-row-filter-input');
const columns = (page) => page.locator('.row-filter-bar mark');
const out = (page) => page.locator('.worksheet-host tr.worksheet-row-out');

test('column names need no backticks, and what is read as a column is coloured', async ({ page }) => {
  await load(page);
  await input(page).fill('年齢 (歳) > 40 & 前 > 5');
  await expect(columns(page)).toHaveText(['年齢 (歳)', '前']);
  await expect(page.locator('#analysis-row-filter-status')).toContainText('1 / 全 4 行');
  // The coloured copy lies exactly behind the text.
  const [copy, box] = await Promise.all([page.locator('.row-filter-bar .expression-input-colours').boundingBox(), input(page).boundingBox()]);
  expect(copy).toEqual(box);

  await input(page).fill('前-後 > 0');
  await expect(columns(page)).toHaveText(['前', '後']);
  await expect(page.locator('.row-filter-bar')).toContainText('「前-後」は計算として読み取りました');

  // From the list: a name goes in as it is, but for one that can be read in two ways.
  await input(page).fill('');
  await page.locator('.row-filter-helpers > summary').click();
  await page.locator('.row-filter-chip', { hasText: '年齢 (歳)' }).click();
  await expect(input(page)).toHaveValue('年齢 (歳)');
  await input(page).fill('');
  await page.locator('.row-filter-chip', { hasText: '前-後' }).click();
  await expect(input(page)).toHaveValue('`前-後`'); // not the difference
  await expect(columns(page)).toHaveText(['`前-後`']);
});

test('the rows left out are greyed, and follow edits and undoing', async ({ page }) => {
  await load(page);
  await expect(out(page)).toHaveCount(0);
  await input(page).fill('年齢 (歳) > 40');
  await expect(out(page)).toHaveCount(0); // not before it is applied
  await input(page).press('Enter');
  await expect(out(page)).toHaveCount(2);
  await expect(out(page).first().locator('td').first()).toHaveAttribute('title', '行の絞り込みで外れた行');
  const colour = (row) => row.locator('td').nth(2).evaluate((cell) => getComputedStyle(cell).backgroundColor);
  const rows = page.locator('.worksheet-host .jss_worksheet > tbody > tr');
  expect(await colour(rows.nth(0))).not.toBe(await colour(rows.nth(1)));

  // An edit that brings a row back into the condition.
  await rows.nth(0).locator('td').nth(3).dblclick();
  await page.keyboard.press('Control+A');
  await page.keyboard.type('60');
  await page.keyboard.press('Enter');
  await expect(out(page)).toHaveCount(1);
  await page.locator('.row-filter-bar').getByRole('button', { name: 'すべての行を使う' }).click();
  await expect(out(page)).toHaveCount(0);
});

test('full-width signs work; the sheet shows the file\'s names; a new name goes into the filter', async ({ page }) => {
  await load(page);
  const title = page.locator('.worksheet-host thead tr:first-child td[data-x="2"] .worksheet-header-name');
  await expect(title).toHaveText('年齢 (歳)');
  await input(page).fill('年齢 (歳)＞４０　＆　前≧５');
  await expect(columns(page)).toHaveText(['年齢 (歳)', '前']);
  await expect(page.locator('#analysis-row-filter-status')).toContainText('1 / 全 4 行');
  await input(page).press('Enter');
  await expect(out(page)).toHaveCount(3);
});

test('in a long sheet the rows left out are greyed also when it is scrolled to the end at once', async ({ page }) => {
  // The rows made in turns wait until they are let go on: the end is reached before them.
  await page.addInitScript(() => {
    const { setTimeout: later } = window;
    const waiting = [];
    window.hold = false;
    window.setTimeout = (run, ms, ...rest) => (window.hold && ms === 0 ? waiting.push(run) && 0 : later(run, ms, ...rest));
    window.letGo = () => { window.hold = false; waiting.splice(0).forEach((run) => later(run, 0)); };
  });
  await load(page);
  const csv = ['a,b', ...Array.from({ length: 1200 }, (_, i) => `${i % 2},${i}`)].join('\n');
  await page.locator('input[data-kind="data"]').first().setInputFiles({ name: 'long.csv', mimeType: 'text/csv', buffer: Buffer.from(csv) });
  await page.locator('.import-dialog').getByRole('button', { name: /取り込|読み込/ }).last().click();
  await expect(page.locator('.import-dialog')).toHaveCount(0);
  await input(page).fill('a == 1');
  await input(page).press('Enter');
  await expect(out(page).first()).toBeVisible();
  // The sheet is made anew in the other language.
  await page.evaluate(() => { document.querySelector('.worksheet-host .jss_worksheet').dataset.old = 'yes'; window.hold = true; });
  await page.getByRole('button', { name: '設定', exact: true }).first().click();
  await page.locator('#settings-locale').selectOption('en');
  await page.keyboard.press('Escape');
  await expect(page.locator('.worksheet-host .jss_worksheet:not([data-old])')).toHaveCount(1);
  await page.locator('.worksheet-host .jss_content').evaluate((node) => { node.scrollTop = node.scrollHeight; });
  const last = page.locator('.worksheet-host tr[data-y="1198"]');
  await expect(last).toHaveCount(1);
  await page.evaluate(() => window.letGo());
  await expect(last).toHaveClass(/worksheet-row-out/);
  await expect(page.locator('.worksheet-host tr[data-y="1199"]')).not.toHaveClass(/worksheet-row-out/);
});
