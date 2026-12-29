import { readFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';

// Columns made from others (src/components/DataTransformDialog.vue): made in one dialog, they follow their source.
const header = (page, name) => page.locator('.worksheet-host thead tr:first-child td[data-x]').filter({ hasText: name }).first();
async function cell(page, name, row = 0) {
  const x = await header(page, name).getAttribute('data-x');
  return page.locator(`.worksheet-host tbody td[data-x="${x}"][data-y="${row}"]`);
}
// Nothing may fail behind the dialog either.
let errors;
test.beforeEach(({ page }) => { errors = []; page.on('pageerror', (error) => errors.push(error.message)); });
test.afterEach(() => { expect(errors).toEqual([]); });

async function type(page, column, text) {
  await (await cell(page, column)).click();
  await page.keyboard.type(text);
  await page.keyboard.press('Enter');
}
async function workMenu(page, name) {
  await page.getByRole('button', { name: 'Work menu' }).click();
  await page.getByRole('menu', { name: 'Work menu' }).getByRole('menuitem', { name, exact: true }).click();
}
async function fromMenu(page, column, item) {
  await header(page, column).click({ button: 'right' });
  await page.locator('.jcontextmenu').getByText(item, { exact: true }).click();
  const dialog = page.locator('.transform-dialog:not(.reshape-dialog)');
  await expect(dialog).toBeVisible();
  return dialog;
}

test('groups from cut points follow the corrected value, and their making can be changed or ended', async ({ page }) => {
  await page.goto('/');
  let dialog = await fromMenu(page, 'Age', 'Divide into groups…');
  await dialog.locator('#transform-groups').selectOption('2');
  await expect(dialog.locator('.transform-cut-point')).toHaveCount(1);
  await dialog.locator('.transform-cut-point').fill('50');
  await expect(dialog.locator('#transform-cut-method')).toHaveValue('manual');
  await expect(dialog.locator('[data-part="after"]')).toContainText('under 50');
  // The line in the histogram moves with the arrow keys, and the names go along.
  const line = dialog.getByRole('slider', { name: 'Cut point 1' });
  await line.focus();
  await page.keyboard.press('ArrowRight');
  const moved = await line.getAttribute('aria-valuenow');
  expect(Number(moved)).toBeGreaterThan(50);
  await expect(dialog.locator('.transform-group-name').first()).toHaveValue('under ' + moved);
  await dialog.locator('.transform-cut-point').fill('50');
  await expect(dialog.locator('#transform-name')).toHaveValue('Age_2groups');
  await dialog.locator('.transform-submit').click();
  await expect(dialog).toBeHidden();

  await expect(header(page, 'Age_2groups').locator('.worksheet-header-derived')).toBeVisible();
  await expect(await cell(page, 'Age_2groups')).toHaveText('under 50');
  await type(page, 'Age', '80');
  await expect(await cell(page, 'Age_2groups')).toHaveText('50 or more');
  await page.locator('.analysis-worksheet-heading strong').click();
  await page.keyboard.press('Control+Z');
  await expect(await cell(page, 'Age_2groups')).toHaveText('under 50');

  dialog = await fromMenu(page, 'Age_2groups', 'Change how it is made…');
  await expect(dialog.locator('.transform-cut-point')).toHaveValue('50');
  await dialog.locator('.transform-cut-point').fill('30');
  await dialog.locator('.transform-submit').click();
  await expect(await cell(page, 'Age_2groups')).toHaveText('30 or more');

  await header(page, 'Age_2groups').click({ button: 'right' });
  await page.locator('.jcontextmenu').getByText('Keep as fixed values', { exact: true }).click();
  await expect(header(page, 'Age_2groups').locator('.worksheet-header-derived')).toHaveCount(0);
});

test('several columns are standardized at once', async ({ page }) => {
  await page.goto('/');
  const dialog = await fromMenu(page, 'Age', 'Transform the numbers…');
  await dialog.locator('#transform-sources').getByRole('checkbox', { name: /Outcome score/ }).check();
  await dialog.getByRole('radio', { name: /Standardize/ }).check();
  await expect(dialog.locator('.transform-names')).toContainText('Age_z, Score_z');
  await expect(dialog.locator('[data-part="after"]')).toContainText('Mean 0, SD 1');
  await dialog.getByRole('button', { name: 'Add 2 columns' }).click();
  await expect(page.locator('.analysis-worksheet-heading')).toContainText('9 Variables');
  await expect(header(page, 'Age_z')).toBeVisible();
  await page.locator('.app-toast').filter({ hasText: 'Age_z, Score_z' }).getByRole('button', { name: 'Undo' }).click();
  await expect(page.locator('.analysis-worksheet-heading')).toContainText('7 Variables');
});

test('values are joined, and the operation keeps the column when it changes', async ({ page }) => {
  await page.goto('/');
  const dialog = await fromMenu(page, 'Severity', 'Replace values…');
  await expect(dialog.locator('.transform-submit')).toBeDisabled();
  await dialog.getByRole('checkbox', { name: 'Select Low' }).check();
  await dialog.getByRole('checkbox', { name: 'Select Medium' }).check();
  await dialog.getByLabel('Join the selected values as').fill('Not high');
  await dialog.locator('.recode-join').click();
  await expect(dialog.locator('[data-part="after"]')).toContainText('Not high');
  await expect(dialog.locator('[data-part="after"]')).not.toContainText('Medium');
  await dialog.locator('[data-operation="expression"]').click();
  await dialog.locator('[data-operation="recode"]').click();
  await expect(dialog.getByLabel('New value for Low')).toHaveValue('Not high');
  await dialog.locator('.transform-submit').click();
  await expect(header(page, 'Severity_recoded')).toBeVisible();
});

test('a narrow screen shows the operations first, then the settings of the chosen one, and goes back', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Data menu' }).click();
  await page.getByRole('menuitem', { name: 'Make a new column…' }).click();
  const dialog = page.locator('.transform-dialog:not(.reshape-dialog)');
  await expect(dialog.locator('.transform-settings')).toBeHidden();
  await dialog.locator('[data-operation="number"]').click();
  await expect(dialog.locator('.transform-settings')).toBeVisible();
  await dialog.locator('.transform-back').click();
  await expect(dialog.locator('.transform-settings')).toBeHidden();
  await expect(dialog.locator('[data-operation="cut"]')).toBeVisible();
});

test('a saved project keeps how a column is made, and the column goes on following', async ({ page }) => {
  await page.goto('/');
  const dialog = await fromMenu(page, 'Age', 'Calculate a new column…');
  await dialog.locator('#transform-expression').fill('Age * 2');
  await dialog.locator('#transform-name').fill('twice');
  await dialog.locator('.transform-submit').click();
  await expect(await cell(page, 'twice')).toHaveText('84');
  const download = page.waitForEvent('download');
  await workMenu(page, 'Export project (.yaml)');
  const buffer = await readFile(await (await download).path());
  // A new tab starts without it (a reload would return to it).
  page = await page.context().newPage();
  await page.goto('/');
  await expect(header(page, 'twice')).toHaveCount(0);
  await page.locator('input.work-menu-file').setInputFiles({ name: 'saved.yaml', mimeType: 'application/yaml', buffer });
  await expect(header(page, 'twice').locator('.worksheet-header-derived')).toBeVisible();
  await type(page, 'Age', '10');
  await expect(await cell(page, 'twice')).toHaveText('20');
});

test('an analysis of such a column is out of date once its source is corrected', async ({ page }) => {
  await page.goto('/');
  const dialog = await fromMenu(page, 'Age', 'Divide into groups…');
  await dialog.locator('.transform-submit').click();
  await expect(header(page, 'Age_3groups')).toBeVisible();
  await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  await page.locator('.analysis-picker-button:visible').first().click({ timeout: 2000 }).catch(() => {});
  await page.locator('.analysis-picker-panel [data-section="frequencies"]').first().click();
  await page.locator('#frequency-variable').click();
  await page.locator('#frequency-variable-listbox [role="option"]').filter({ hasText: 'Age_3groups' }).click();
  await page.locator('.run-button').click();
  await expect(page.locator('[data-table="frequencies"]')).toContainText('under 43');
  await type(page, 'Age', '41'); // still in the same group
  await expect(await cell(page, 'Age')).toHaveText('41');
  await expect(page.locator('.card-status-band')).toHaveCount(0);
  await type(page, 'Age', '90');
  await expect(await cell(page, 'Age_3groups')).toHaveText('52 or more');
  await expect(page.locator('.card-status-band')).toHaveAttribute('data-state', 'stale');
});

test('every character typed at the edge of the grid is kept', async ({ page }) => {
  await page.goto('/');
  for (const column of ['Age', 'Score', 'Follow-up']) {
    const target = await cell(page, column);
    // The cell ends exactly at the edge: opening its text box scrolls the grid.
    await target.evaluate((element) => element.scrollIntoView({ block: 'nearest', inline: 'nearest' }));
    await target.click();
    await page.keyboard.type('123', { delay: 40 });
    await page.keyboard.press('Tab');
    await expect(target).toHaveText('123');
  }
  // The arrow keys to a column out of sight, then typing at once.
  await (await cell(page, 'Subject', 1)).click();
  for (let i = 0; i < 4; i += 1) await page.keyboard.press('ArrowRight');
  await page.keyboard.type('456', { delay: 40 });
  await page.keyboard.press('Enter');
  await expect(await cell(page, 'Follow-up', 1)).toHaveText('456');
});

const SURVEY = `id,sex,stage,born,visit,price,q1,q2,q3
1,F,I,1990-05-15,2023-05-14,"1,200円",1,5,3
2,M,II,令和元年5月1日,2023/5/14,<500,2,4,
3,F,II,1980/2/29,2023-05-14,三千五百,5,1,4
4,M,I,2000-13-01,2023-05-14,80kg,4,2,5
`;
async function openSurvey(page) {
  await page.goto('/');
  await page.locator('input[data-kind="data"]').setInputFiles({ name: 'survey.csv', mimeType: 'text/csv', buffer: Buffer.from(SURVEY) });
  await page.getByRole('button', { name: 'Import data' }).last().click();
  await expect(header(page, 'born')).toBeVisible();
}
const columnValues = (page, name) => Promise.all([0, 1, 2, 3].map(async (row) => (await cell(page, name, row)).textContent()));

test('the sum of questionnaire items, one reversed, follows a corrected answer', async ({ page }) => {
  await openSurvey(page);
  const dialog = await fromMenu(page, 'q1', 'Other ways to make a new column…');
  await dialog.locator('[data-operation="total"]').click();
  const add = dialog.getByRole('button', { name: 'Add column' });
  await expect(add).toBeDisabled(); // one column is not enough
  for (const name of ['q2', 'q3']) await dialog.locator('.column-list-options').getByRole('checkbox', { name }).check();
  // The name of the operation heads its settings.
  await expect(dialog.locator('.transform-heading h3')).toHaveText('Sum or mean of columns');
  await dialog.locator('.total-reversed summary').click();
  await dialog.locator('.total-reversed').getByRole('checkbox', { name: 'q2' }).check();
  await expect(dialog.locator('.total-example')).toContainText('1 → 5, 2 → 4');
  await expect(dialog.locator('#transform-low')).toHaveValue('1');
  await expect(dialog.locator('#transform-high')).toHaveValue('5');
  await expect(dialog.locator('#transform-name')).toHaveValue('q_sum');
  await dialog.locator('#transform-need').selectOption('2');
  await add.click();
  await expect(dialog).toBeHidden();
  expect(await columnValues(page, 'q_sum')).toEqual(['5', '6', '14', '13']);
  await type(page, 'q1', '3');
  await expect(await cell(page, 'q_sum')).toHaveText('7');
  // Opened again, the dialog shows how the column was made.
  await fromMenu(page, 'q_sum', 'Change how it is made…');
  await expect(dialog.locator('#transform-need')).toHaveValue('2');
  await expect(dialog.locator('.total-reversed').getByRole('checkbox', { name: 'q2' })).toBeChecked();
});

test('ages from dates, numbers from text and combined categories', async ({ page }) => {
  await openSurvey(page);
  let dialog = await fromMenu(page, 'born', 'Other ways to make a new column…');
  await dialog.locator('[data-operation="dates"]').click();
  const second = dialog.locator('[data-date="2"]');
  await expect(dialog.locator('[data-date="1"]')).toContainText('3 / 4 (75%)');
  await dialog.locator('#transform-date-2').click();
  await second.getByRole('option', { name: /^visit/ }).click();
  await expect(dialog.locator('#transform-name')).toHaveValue('difference_born_visit');
  // The choices name the columns: which one is subtracted from which.
  await dialog.locator('#transform-method').selectOption({ label: 'visit − born' });
  await dialog.locator('#transform-unit').selectOption('years');
  await expect(dialog.locator('.preview-lost')).toContainText('2000-13-01');
  await dialog.locator('#transform-name').fill('years_old');
  await dialog.getByRole('button', { name: 'Add column' }).click();
  await expect(dialog).toBeHidden();
  expect(await columnValues(page, 'years_old')).toEqual(['32', '4', '43', '']);

  dialog = await fromMenu(page, 'price', 'Take the numbers from the text…');
  await expect(dialog.locator('.parse-table tbody tr').first()).toContainText('<500');
  await dialog.getByRole('button', { name: 'Add column' }).click();
  await expect(dialog).toBeHidden();
  expect(await columnValues(page, 'price_number')).toEqual(['1200', '', '3500', '80']);

  dialog = await fromMenu(page, 'sex', 'Other ways to make a new column…');
  await dialog.locator('[data-operation="combine"]').click();
  await dialog.locator('.column-list-options').getByRole('checkbox', { name: 'stage' }).check();
  await expect(dialog.locator('[data-part="after"]')).toContainText('F × II');
  await dialog.getByRole('button', { name: 'Add column' }).click();
  await expect(dialog).toBeHidden();
  expect(await columnValues(page, 'sex_stage')).toEqual(['F × I', 'M × II', 'F × II', 'M × I']);
  // The making of a difference of dates comes back as it was, here with a fixed end.
  await fromMenu(page, 'years_old', 'Change how it is made…');
  await expect(dialog.locator('#transform-unit')).toHaveValue('years');
  await expect(dialog.locator('#transform-method')).toHaveValue('2-1');
  await second.getByRole('radio', { name: 'Use a constant' }).check();
  await dialog.locator('#transform-constant-time').fill('10:00');
  await expect(second).toContainText('enter a date here too');
  await dialog.locator('#transform-constant-time').fill('');
  await dialog.locator('#transform-constant-date').fill('2020-05-15');
  await dialog.getByRole('button', { name: 'Change column' }).click();
  await expect(dialog).toBeHidden();
  expect(await columnValues(page, 'years_old')).toEqual(['30', '1', '40', '']);
});

test('one item of the menu opens the dialog; operations that need other data say so', async ({ page }) => {
  await page.goto('/');
  await page.locator('.data-menu-button').click();
  await page.getByRole('menuitem', { name: 'Make a new column…' }).click();
  const dialog = page.locator('.transform-dialog:not(.reshape-dialog)');
  await expect(dialog.locator('[data-operation="dates"]')).toBeDisabled();
  await expect(dialog.locator('[data-operation="dates"]')).toContainText('Needs a column of dates or times');
  // The column that happens to be selected is not taken for one of the questions.
  await dialog.locator('[data-operation="total"]').click();
  await expect(dialog.locator('.column-list-options input:checked')).toHaveCount(0);
});

test('missing values are filled in beside the original column, with what that does said', async ({ page }) => {
  await page.goto('/');
  const before = await (await cell(page, 'Age', 1)).innerText();
  await (await cell(page, 'Age', 1)).click();
  await page.keyboard.press('Delete');
  await expect(await cell(page, 'Age', 1)).not.toHaveText(before);
  const dialog = await fromMenu(page, 'Age', 'Transform the numbers…');
  // A power is found from the data and given with its interval.
  await dialog.getByRole('radio', { name: /^Box–Cox/ }).check();
  await expect(dialog.locator('.transform-power')).toHaveText(/^λ = .+ \(95% CI .+ to .+\)$/);
  await expect(dialog.locator('#transform-name')).toHaveValue('Age_boxcox');
  await dialog.locator('[data-operation="fill"]').click();
  await expect(dialog.locator('.transform-filled')).toHaveText(/^Filled in: \d+ of \d+ rows/);
  await dialog.getByRole('radio', { name: 'Straight line between neighbours' }).check();
  await expect(dialog.locator('.transform-settings')).toContainText('Only for rows in the order of time');
  await expect(dialog.locator('.preview-missing')).toContainText('Missing: 0');
  await dialog.getByRole('button', { name: 'Add column' }).click();
  await expect(await cell(page, 'Age_filled', 1)).not.toHaveText('');
  await expect(await cell(page, 'Age', 1)).not.toHaveText(before);
});

test('a column that cannot be transformed says why, by name', async ({ page }) => {
  await page.goto('/');
  await type(page, 'Age', '0');
  const dialog = await fromMenu(page, 'Age', 'Transform the numbers…');
  await dialog.getByRole('radio', { name: /^Box–Cox/ }).check();
  await expect(dialog.locator('#transform-hint')).toContainText('Age has values of 0 or less');
  await expect(dialog.getByRole('button', { name: 'Add column' })).toBeDisabled();
  await dialog.getByRole('radio', { name: /^Yeo–Johnson/ }).check();
  await expect(dialog.getByRole('button', { name: 'Add column' })).toBeEnabled();
});

test('new values stay when the dialog was last open for another column', async ({ page }) => {
  await page.goto('/');
  for (const [column, level] of [['Severity', 'Low'], ['Group', 'Control']]) {
    const made = await fromMenu(page, column, 'Replace values…');
    await made.getByLabel(`New value for ${level}`).fill(`${level} 2`);
    await made.locator('.transform-submit').click();
    await expect(header(page, `${column}_recoded`)).toBeVisible();
  }
  const dialog = await fromMenu(page, 'Severity_recoded', 'Change how it is made…');
  await expect(dialog.getByLabel('New value for Low')).toHaveValue('Low 2');
});
