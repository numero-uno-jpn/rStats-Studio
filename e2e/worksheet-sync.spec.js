// The worksheet and the data it shows are the same after every kind of change, and stay so after the next edit.
import { expect, test } from '@playwright/test';

let errors;
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', (error) => errors.push(error.message)); });
test.afterEach(() => { expect(errors).toEqual([]); });

async function load(page, text) {
  await page.goto('/rStats-Studio/');
  await page.locator('input[data-kind="data"]').first().setInputFiles({ name: 'd.csv', mimeType: 'text/csv', buffer: Buffer.from(text) });
  await page.getByRole('button', { name: 'Import data' }).last().click();
  await expect(page.locator('.import-dialog')).toHaveCount(0);
  await expect(cell(page, 1, 0)).toBeVisible();
}
const cell = (page, x, y) => page.locator(`.worksheet-host tbody td[data-x="${x}"][data-y="${y}"]`);
const project = (page) => page.evaluate(() => window.__rStatsStudioTest.project());
async function edit(page, x, y, value) {
  await cell(page, x, y).dblclick();
  await page.keyboard.press('Control+a');
  await page.keyboard.type(value);
  await page.keyboard.press('Enter');
}
const stored = async (page) => {
  const { dataset } = await project(page);
  return dataset.rows.map((row) => dataset.variables.map(({ name }) => row[name] ?? '').join(','));
};
const shown = (page) => page.locator('.worksheet-host tbody tr').evaluateAll((rows) => rows
  .map((row) => [...row.querySelectorAll('td[data-x]')].filter((td) => td.dataset.x !== '0').map((td) => td.textContent).join(',')));
/** Both the data and the cells hold these rows. */
async function expectRows(page, rows) {
  await expect.poll(() => stored(page)).toEqual(rows);
  await expect.poll(() => shown(page)).toEqual(rows);
}
const undoOutside = async (page) => {
  await page.evaluate(() => document.activeElement?.blur());
  await page.keyboard.press('Control+z');
};
const CSV = 'g,x,y\nA,3,10\nB,1,20\nC,2,30\n';

test('an undone edit does not come back with the next one', async ({ page }) => {
  await load(page, CSV);
  await edit(page, 2, 0, '99');
  await expectRows(page, ['A,99,10', 'B,1,20', 'C,2,30']);
  await undoOutside(page);
  await expectRows(page, ['A,3,10', 'B,1,20', 'C,2,30']);
  await edit(page, 3, 1, '77');
  await expectRows(page, ['A,3,10', 'B,1,77', 'C,2,30']);
});

test('a deleted row comes back with Undo, and stays', async ({ page }) => {
  await load(page, CSV);
  await cell(page, 1, 1).click();
  await cell(page, 1, 1).click({ button: 'right' });
  await page.locator('.jcontextmenu').getByText(/^Delete.*row/i).click();
  await expectRows(page, ['A,3,10', 'C,2,30']);
  await undoOutside(page);
  await expectRows(page, ['A,3,10', 'B,1,20', 'C,2,30']);
  await edit(page, 2, 0, '5');
  await expectRows(page, ['A,5,10', 'B,1,20', 'C,2,30']);
});

test('sorting is undone in the sheet too', async ({ page }) => {
  await load(page, CSV);
  await page.locator('.worksheet-header-sort').nth(1).click();
  await expectRows(page, ['B,1,20', 'C,2,30', 'A,3,10']);
  await undoOutside(page);
  await expectRows(page, ['A,3,10', 'B,1,20', 'C,2,30']);
});

test('Undo inside the sheet takes back the last step only', async ({ page }) => {
  await load(page, CSV);
  await edit(page, 2, 0, '91');
  await page.locator('.row-filter-bar input, .row-filter-bar textarea').first().fill('y > 10');
  await page.keyboard.press('Enter');
  await expect.poll(async () => (await project(page)).dataset.rowFilter?.expression).toBe('y > 10');
  await cell(page, 1, 2).click();
  await page.keyboard.press('Control+z');
  await expect.poll(async () => (await project(page)).dataset.rowFilter?.expression ?? '').toBe('');
  await expectRows(page, ['A,91,10', 'B,1,20', 'C,2,30']);
});

test('rows hidden by a filter under the headers are not deleted with those around them', async ({ page }) => {
  await load(page, 'g,x\nA,1\nB,2\nA,3\nB,4\nC,5\n');
  await page.locator('.worksheet-host thead tr').nth(1).locator('td[data-x="1"]').dblclick();
  await page.locator('.jdropdown-item').filter({ hasText: 'A' }).first().click();
  await page.keyboard.press('Escape');
  await page.locator('.jdropdown-backdrop').click({ force: true, timeout: 1000 }).catch(() => {});
  await expect.poll(() => shown(page)).toEqual(['A,1', 'A,3']);
  await cell(page, 1, 0).click();
  await cell(page, 1, 2).click({ modifiers: ['Shift'] });
  await cell(page, 1, 2).click({ button: 'right' });
  await page.locator('.jcontextmenu').getByText(/^Delete.*row/i).click();
  await expect.poll(() => stored(page)).toEqual(['B,2', 'B,4', 'C,5']);
});

test('what is typed fits its column: decimals, blanks and words', async ({ page }) => {
  await load(page, CSV);
  await edit(page, 2, 0, '2.5');
  await expect.poll(async () => (await project(page)).dataset.variables[1].type).toBe('number');
  await edit(page, 2, 1, ' ');
  await expectRows(page, ['A,2.5,10', 'B,,20', 'C,2,30']);
  await edit(page, 3, 0, 'high');
  await expectRows(page, ['A,2.5,', 'B,,20', 'C,2,30']);
  await expect(page.locator('.app-toast')).toBeVisible();
});

test('a missing value of a text column stays missing when another cell is edited', async ({ page }) => {
  await load(page, 'g,x\nA,1\nNA,2\nB,3\n');
  await edit(page, 2, 0, '7');
  await expect.poll(() => stored(page)).toEqual(['A,7', ',2', 'B,3']);
  expect((await project(page)).dataset.rows[1].g).toBeNull();
});

test('a paste is one change: one notice, one step of Undo', async ({ page }) => {
  await load(page, CSV);
  await cell(page, 2, 1).click();
  await page.evaluate(() => {
    const clipboardData = new DataTransfer();
    clipboardData.setData('text/plain', 'n/a|21;n/a|31;6|40'.replaceAll('|', '\t').replaceAll(';', '\n'));
    document.activeElement.dispatchEvent(new ClipboardEvent('paste', { clipboardData, bubbles: true, cancelable: true }));
  });
  await expectRows(page, ['A,3,10', 'B,,21', 'C,,31', ',6,40']);
  await expect(page.locator('.app-toast', { hasText: 'could not be read' })).toHaveText(/^2 value/);
  await undoOutside(page);
  await expectRows(page, ['A,3,10', 'B,1,20', 'C,2,30']);
});

test('text that begins with "=" is text, in the sheet too', async ({ page }) => {
  await load(page, 'g,x\n=A2,1\nB,2\nC,3\n');
  await edit(page, 1, 1, '=abc');
  await expectRows(page, ['=A2,1', '=abc,2', 'C,3']);
});
