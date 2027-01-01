// The worksheet and the data it shows are the same after every kind of change, and stay so after the next edit.
import { expect, test } from '@playwright/test';

let errors;
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', (error) => errors.push(error.message)); });
test.afterEach(() => { expect(errors).toEqual([]); });

async function load(page, text) {
  await page.goto('/');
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

test('a filter under the headers says that it only changes the view', async ({ page }) => {
  await load(page, 'g,x\nA,1\nB,2\nA,3\n');
  const notice = page.locator('.worksheet-view-only');
  await expect(notice).toHaveCount(0);
  await page.locator('.worksheet-host thead tr').nth(1).locator('td[data-x="1"]').dblclick();
  await page.locator('.jdropdown-item').filter({ hasText: 'A' }).first().click();
  await page.keyboard.press('Escape');
  await page.locator('.jdropdown-backdrop').click({ force: true, timeout: 1000 }).catch(() => {});
  await expect(notice).toContainText('Showing 2 of 3 rows');
  await notice.getByRole('button', { name: 'Show all rows' }).click();
  await expect(notice).toHaveCount(0);
  await expect.poll(() => shown(page)).toEqual(['A,1', 'B,2', 'A,3']);
});

test('the import offers to read a column of numbers with some words as numbers', async ({ page }) => {
  await page.goto('/');
  await page.locator('input[type=file]').first().setInputFiles({ name: 'bp.csv', mimeType: 'text/csv', buffer: Buffer.from('g,bp\nA,120\nB,not measured\nA,130\n') });
  const dialog = page.locator('.import-dialog');
  await expect(dialog.locator('.import-mixed')).toContainText('not numbers (not measured)');
  await dialog.locator('[data-import="as-numbers"]').check();
  await dialog.locator('.button-primary').last().click();
  await expect.poll(async () => (await project(page)).dataset.rows.map(({ bp }) => bp)).toEqual([120, null, 130]);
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

test('the search lists only the rows that a filter under the headers shows', async ({ page }) => {
  await load(page, 'g,x\nA,1\nB,11\nA,12\nB,4\n');
  const search = async () => { await page.locator('.worksheet-search-input').fill('1'); await page.keyboard.press('Enter'); };
  await search();
  const list = page.locator('dialog[open]');
  await expect(list).toContainText('11');
  await page.keyboard.press('Escape');
  await page.locator('.worksheet-host thead tr').nth(1).locator('td[data-x="1"]').dblclick();
  await page.locator('.jdropdown-item').filter({ hasText: 'A' }).first().click();
  await page.keyboard.press('Escape');
  await page.locator('.jdropdown-backdrop').click({ force: true, timeout: 1000 }).catch(() => {});
  await expect.poll(() => shown(page)).toEqual(['A,1', 'A,12']);
  await search();
  await expect(list).toContainText('12');
  await expect(list).not.toContainText('11');
});

test('the order of the categories can be reset also when there are too many to list', async ({ page }) => {
  await load(page, `g,x\n${Array.from({ length: 51 }, (_, i) => `c${i + 10},${i}`).join('\n')}\n`);
  await page.locator('.column-overview .column-overview-item').first().click();
  const details = page.locator('dialog.variable-inspector');
  await expect(details.locator('.level-order-list')).toHaveCount(0);
  await details.getByLabel('Value treated as missing').fill('c60');
  await details.getByRole('button', { name: 'Add', exact: true }).click();
  await details.getByRole('button', { name: 'c10: drag to reorder' }).focus();
  await page.keyboard.press('Alt+ArrowDown');
  const levels = async () => (await project(page)).dataset.variables[0].levels?.length ?? 0;
  await expect.poll(levels).toBe(50);
  await details.getByRole('button', { name: 'Remove: c60' }).click();
  await expect(details.locator('.level-order-list')).toHaveCount(0);
  await details.locator('.level-order-reset').click();
  await expect.poll(levels).toBe(0);
  await expect(details.locator('.level-order-reset')).toHaveCount(0);
});

test('the range of missing values takes the decimal comma of the language', async ({ page }) => {
  await load(page, 'x\n1\n1.7\n2.4\n3\n');
  await page.locator('.settings-button').click();
  await page.locator('#settings-locale').selectOption('de');
  await page.locator('.settings-dialog .button-primary').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  await page.locator('.column-overview .column-overview-item').first().click();
  const details = page.locator('dialog.variable-inspector');
  await details.locator('[id$="-range-low"]').fill('1,5');
  await details.locator('[id$="-range-high"]').fill('2,5');
  await details.locator('[id$="-range-high"]').locator('xpath=../../button[1]').click();
  await expect.poll(async () => (await project(page)).dataset.variables[0].missingRange).toEqual({ low: 1.5, high: 2.5 });
  await expect(details.locator('.variable-user-missing-count')).toHaveText('2');
});

test('a row filter that was typed and not applied does not stay beside other data', async ({ page }) => {
  await load(page, CSV);
  const field = page.locator('#analysis-row-filter-input');
  await field.fill('y > 10');
  await edit(page, 1, 0, 'C');
  await expect(field).toHaveValue('y > 10');
  await page.locator('input[data-kind="data"]').first().setInputFiles({ name: 'e.csv', mimeType: 'text/csv', buffer: Buffer.from('x,y\n1,2\n3,4\n') });
  await page.getByRole('button', { name: 'Import data' }).last().click();
  await expect(page.locator('.import-dialog')).toHaveCount(0);
  await expect(field).toHaveValue('');
});

test('a number that is emptied is missing, not 0, however it is emptied', async ({ page }) => {
  await load(page, 'g,x,y\nA,3,1.5\nB,1,2.5\nC,0,3.5\nD,4,4.5\n');
  const empty = async (open) => { await open(); await page.keyboard.press('Control+a'); await page.keyboard.press('Backspace'); await page.keyboard.press('Enter'); };
  await empty(() => cell(page, 2, 0).dblclick());
  await expectRows(page, ['A,,1.5', 'B,1,2.5', 'C,0,3.5', 'D,4,4.5']);
  await empty(async () => { await cell(page, 3, 1).click(); await page.keyboard.press('F2'); });
  await expectRows(page, ['A,,1.5', 'B,1,', 'C,0,3.5', 'D,4,4.5']);
  await cell(page, 2, 3).click();
  await page.keyboard.press('Delete');
  await expectRows(page, ['A,,1.5', 'B,1,', 'C,0,3.5', 'D,,4.5']);
  expect((await project(page)).dataset.rows.map(({ x }) => x)).toEqual([null, 1, 0, null]);
  // Also a cell that was 0, as it was read and after Undo has written it again.
  await page.waitForTimeout(500); // edits within 400 ms are one step of Undo
  await empty(() => cell(page, 2, 2).dblclick());
  await expectRows(page, ['A,,1.5', 'B,1,', 'C,,3.5', 'D,,4.5']);
  await page.keyboard.press('Control+z');
  await expectRows(page, ['A,,1.5', 'B,1,', 'C,0,3.5', 'D,,4.5']);
  await empty(() => cell(page, 2, 2).dblclick());
  await expectRows(page, ['A,,1.5', 'B,1,', 'C,,3.5', 'D,,4.5']);
  await page.keyboard.press('Control+z');
  await expectRows(page, ['A,,1.5', 'B,1,', 'C,0,3.5', 'D,,4.5']);
  // An empty cell that is opened and left stays missing, and a 0 that is typed is 0.
  await cell(page, 2, 0).dblclick();
  await page.keyboard.press('Enter');
  await edit(page, 2, 3, '0');
  await expectRows(page, ['A,,1.5', 'B,1,', 'C,0,3.5', 'D,0,4.5']);
});
