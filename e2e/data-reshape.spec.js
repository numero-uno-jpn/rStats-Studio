import { expect, test } from '@playwright/test';

const WIDE = `id,sex,before,after\ns1,F,5,6\ns2,M,4,\ns3,F,7,9\ns3,F,7,9\n`;

// Nothing may fail behind the dialog either.
let errors;
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', (error) => errors.push(error.message)); });
test.afterEach(() => { expect(errors).toEqual([]); });

async function load(page, text, name = 'visits.csv') {
  await page.goto('/');
  await page.locator('input[data-kind="data"]').first().setInputFiles({ name, mimeType: 'text/csv', buffer: Buffer.from(text) });
  await page.getByRole('button', { name: 'Import data' }).last().click();
  await expect(page.locator('.import-dialog')).toHaveCount(0);
}
async function openDialog(page, operation) {
  await page.locator('.data-menu-button').click();
  await page.getByRole('menuitem', { name: 'Rearrange the data…' }).click();
  const dialog = page.locator('.reshape-dialog');
  await dialog.locator(`[data-operation="${operation}"]`).click();
  return dialog;
}
const choose = (dialog, picker, name) => dialog.locator(picker).getByRole('checkbox', { name }).check();
const after = (dialog) => dialog.locator('.table-preview').last();

test('repeated rows and rows with missing values are deleted, and come back with Undo', async ({ page }) => {
  await load(page, WIDE);
  const dialog = await openDialog(page, 'rows');
  await expect(dialog.locator('.transform-heading h3')).toHaveText('Delete rows');
  await expect(dialog.locator('.transform-submit')).toHaveText('Delete 1 rows');
  await dialog.getByRole('radio', { name: 'Repeated rows' }).check();
  await dialog.locator('.transform-submit').click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText('1 rows were deleted.')).toBeVisible();
  await expect(page.getByText('3 rows · 4 variables')).toBeVisible();
  await page.getByRole('button', { name: 'Undo' }).last().click();
  await expect(page.getByText('4 rows · 4 variables')).toBeVisible();
});

test('rows by a condition and by hand; not all of them', async ({ page }) => {
  await load(page, WIDE);
  const dialog = await openDialog(page, 'rows');
  await dialog.getByRole('radio', { name: 'Rows that meet a condition' }).check();
  await dialog.locator('#transform-expression').fill('before + 1');
  await expect(dialog.locator('#transform-expression-problem')).not.toBeEmpty();
  await dialog.locator('#transform-expression').fill('before > 0');
  await expect(dialog.locator('#reshape-hint')).toContainText('All rows would be deleted');
  await dialog.locator('#transform-expression').fill('before > mean(before)');
  await expect(dialog.locator('.transform-submit')).toHaveText('Delete 2 rows');
  await dialog.getByRole('radio', { name: 'Rows chosen by hand' }).check();
  await expect(dialog.locator('.transform-submit')).toBeDisabled();
  await dialog.locator('#reshape-search').fill('s2');
  await dialog.locator('.row-picker tbody input').check();
  await dialog.locator('.transform-submit').click();
  await expect(page.getByText('3 rows · 4 variables')).toBeVisible();
});

test('columns are deleted together, but not one that the row filter uses', async ({ page }) => {
  await load(page, WIDE);
  await page.locator('.row-filter-bar input, .row-filter-bar textarea').first().fill('before > 4');
  await page.locator('.row-filter-bar').getByRole('button', { name: 'Apply' }).click();
  const dialog = await openDialog(page, 'columns');
  await choose(dialog, '#reshape-columns', /^before/);
  await expect(dialog.locator('#reshape-hint')).toContainText('The row filter uses before');
  await dialog.locator('#reshape-columns').getByRole('checkbox', { name: /^before/ }).uncheck();
  await choose(dialog, '#reshape-columns', /^sex/);
  await choose(dialog, '#reshape-columns', /^after/);
  await dialog.locator('.transform-submit').click();
  await expect(page.getByText('2 columns were deleted.')).toBeVisible();
});

test('wide to long and back to wide', async ({ page }) => {
  await load(page, WIDE.split('\n').slice(0, 4).join('\n'));
  let dialog = await openDialog(page, 'longer');
  await choose(dialog, '#reshape-long-values', /^before/);
  await choose(dialog, '#reshape-long-values', /^after/);
  const ids = dialog.locator('#reshape-long-ids').getByRole('checkbox', { name: /^id/ });
  await ids.check();
  await dialog.locator('#reshape-names-to').fill('time');
  await dialog.locator('#reshape-values-to').fill('score');
  await expect(after(dialog).locator('th')).toHaveText(['id', 'sex', 'time', 'score']);
  await expect(after(dialog).locator('tbody tr').nth(1)).toContainText('s1Fafter6');
  await dialog.locator('.transform-submit').click();
  await expect(page.getByText('6 rows · 4 variables')).toBeVisible();

  dialog = await openDialog(page, 'wider');
  await dialog.locator('#reshape-wide-ids').getByRole('checkbox', { name: /^id/ }).check();
  await choose(dialog, '#reshape-wide-names', /^time/);
  await choose(dialog, '#reshape-wide-values', /^score/);
  await expect(after(dialog).locator('th')).toHaveText(['id', 'sex', 'before', 'after']);
  await dialog.locator('.transform-submit').click();
  await expect(page.getByText('3 rows · 4 variables')).toBeVisible();
});

test('several values in one place ask for a rule; a summary for each group', async ({ page }) => {
  await load(page, 'id,time,score,note\na,x,1,k\na,x,4,l\na,y,9,m\nb,x,2,n\n');
  let dialog = await openDialog(page, 'wider');
  await dialog.locator('#reshape-wide-ids').getByRole('checkbox', { name: /^id/ }).check();
  await choose(dialog, '#reshape-wide-names', /^time/);
  await choose(dialog, '#reshape-wide-values', /^score/);
  await expect(dialog.locator('.transform-submit')).toBeDisabled();
  // Words have no mean: the rule is asked again.
  await dialog.locator('#reshape-rule').selectOption('mean');
  await choose(dialog, '#reshape-wide-values', /^note/);
  await expect(dialog.locator('#reshape-rule option')).toHaveCount(4);
  await expect(dialog.locator('.transform-submit')).toBeDisabled();
  await dialog.locator('#reshape-wide-values').getByRole('checkbox', { name: /^note/ }).uncheck();
  await dialog.locator('#reshape-rule').selectOption('mean');
  await expect(after(dialog).locator('tbody tr').first()).toContainText('a2.59');
  await dialog.locator('[data-operation="summary"]').click();
  await choose(dialog, '#reshape-groups', /^id/);
  await choose(dialog, '#reshape-summary-values', /^score/);
  await expect(after(dialog).locator('th')).toHaveText(['id', 'rows', 'score_Mean', 'score_SD']);
  await expect(after(dialog).locator('tbody tr').nth(1)).toContainText('b12—');
});

test('another file is joined by its ID', async ({ page }) => {
  await load(page, WIDE.split('\n').slice(0, 4).join('\n'));
  const dialog = await openDialog(page, 'join');
  await dialog.locator('#reshape-file').setInputFiles({ name: 'lab.csv', mimeType: 'text/csv', buffer: Buffer.from('patient,crp\ns1,0.5\ns3,1.5\ns9,3\n') });
  await dialog.locator('[data-key="here"]').selectOption({ label: 'id' });
  await dialog.locator('[data-key="there"]').selectOption({ label: 'patient' });
  await expect(dialog.locator('.reshape-notes')).toContainText('Matched: 2 of 3 rows');
  await expect(dialog.locator('.reshape-notes')).toContainText('s9');
  await dialog.locator('.transform-submit').click();
  await expect(page.getByText('3 rows · 5 variables')).toBeVisible();
});

test('a part that cannot be loaded is said in the dialogs that need it', async ({ page }) => {
  await page.route('**/assets/timeseries*.js', (route) => route.abort());
  await load(page, WIDE);
  const dialog = await openDialog(page, 'rows');
  await expect(dialog.locator('#reshape-hint')).toContainText('could not be loaded');
  await expect(dialog.locator('.transform-submit')).toBeDisabled();
  await page.keyboard.press('Escape');
  await page.locator('.data-menu-button').click();
  await page.getByRole('menuitem', { name: 'Make a new column…' }).click();
  await expect(page.locator('dialog[open] [role="alert"]')).toContainText('could not be loaded');
});
