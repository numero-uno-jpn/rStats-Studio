import { test, expect } from '@playwright/test';
import { writeFormula } from './helpers/write-formula.js';

// Notebook cards and data changes (docs/NOTEBOOK_DATA_CHANGES.ja.md): the status band above a result,
// the badges in the Notebook, the notice when cards can no longer be computed. A card that matches the data
// shows no band; nothing is recalculated by itself.

async function selectAnalysis(page, section) {
  // The analysis picker shows in the "Analysis" view: switch to it first.
  if (!(await page.locator('.analysis-picker-button:visible').count())) await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  const button = page.locator('.analysis-picker-button:visible').first();
  if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
  await page.locator('.analysis-picker-panel:visible').first().locator('[data-section="' + section + '"]').click();
}

async function descriptivesCard(page) {
  await page.goto('/');
  await selectAnalysis(page, 'descriptives');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('#research-notebook .notebook-latest')).toHaveCount(1);
  await expect(page.locator('.card-status-band')).toHaveCount(0);
  return page.locator('.card-status-band');
}

async function filterRows(page, expression) {
  const box = page.getByRole('textbox', { name: 'Row filter' }).first();
  await box.fill(expression);
  await box.press('Enter');
}

test('a change to the rows: the card warns with three choices and is not recalculated; Undo brings back the first result', async ({ page }) => {
  const band = await descriptivesCard(page);
  await filterRows(page, 'Age > 40');
  await expect(band).toHaveAttribute('data-state', 'stale');
  await expect(band).toContainText('no longer matches the current data');
  await expect(band.getByRole('button')).toHaveText(['Rerun this block', 'Duplicate and run', 'Fix the result without rerunning']);
  await expect(page.locator('#research-notebook .notebook-stale')).toHaveCount(1);
  await page.locator('body').click({ position: { x: 5, y: 5 } });
  await page.keyboard.press('Control+z');
  await expect(band).toHaveCount(0);
  await expect(page.locator('#research-notebook .notebook-latest')).toHaveCount(1);
});

test('rerun: the card is computed again from the current data and the warning goes', async ({ page }) => {
  const band = await descriptivesCard(page);
  await filterRows(page, 'Age > 40');
  await band.getByRole('button', { name: 'Rerun this block' }).click();
  await expect(band).toHaveCount(0);
  await expect(page.locator('#research-notebook .notebook-block')).toHaveCount(1);
  await expect(page.locator('#research-notebook .notebook-latest')).toHaveCount(1);
});

test('duplicate and run: the card keeps its result, fixed, and a new card is computed from the current data', async ({ page }) => {
  const band = await descriptivesCard(page);
  await filterRows(page, 'Age > 40');
  await band.getByRole('button', { name: 'Duplicate and run' }).click();
  await expect(page.locator('#research-notebook .notebook-block')).toHaveCount(2);
  await expect(page.locator('#research-notebook .notebook-latest')).toHaveCount(1);
  await expect(page.locator('#research-notebook .notebook-fixed')).toHaveCount(1);
  await expect(band).toHaveCount(0);
});

test('fix without rerunning: the card keeps the result of its data and says it is fixed', async ({ page }) => {
  const band = await descriptivesCard(page);
  await filterRows(page, 'Age > 40');
  await band.getByRole('button', { name: 'Fix the result without rerunning' }).click();
  await expect(band).toContainText('This fixed result comes from the data at the time it was made.');
  await expect(band).toContainText('Fixed result');
  await expect(page.locator('#research-notebook .notebook-block')).toHaveCount(1);
});

test('a used column set not to be used blocks the card: reasons in the band, a notice with Undo', async ({ page }) => {
  const band = await descriptivesCard(page);
  const panel = page.locator('.excluded-columns-panel').first();
  await panel.locator('summary').click();
  await panel.getByRole('button', { name: 'Score', exact: true }).click();
  await expect(band).toHaveAttribute('data-state', 'blocked');
  await expect(band).toContainText('the column “Score” is set not to be used');
  await expect(page.locator('#research-notebook .notebook-blocked')).toHaveCount(1);
  const notice = page.locator('.app-toast[data-tone="warning"]').filter({ hasText: 'can no longer be computed' });
  await expect(notice).toContainText('1 cards');
  await notice.getByRole('button', { name: 'Undo' }).click();
  await expect(band).toHaveCount(0);
});

test('a fixed card after a change: the band offers a new card from the current data', async ({ page }) => {
  const band = await descriptivesCard(page);
  await page.locator('#research-notebook .notebook-block-actions button[aria-label="Fix result"]').first().click();
  await expect(band).toContainText('Fixed result');
  await filterRows(page, 'Age > 40');
  await expect(band).toHaveAttribute('data-state', 'stale');
  await expect(band).toContainText('This fixed result comes from the data at the time it was made.');
  await expect(page.locator('#research-notebook .notebook-changed')).toHaveCount(1);
  await band.getByRole('button', { name: 'New card from the current data' }).click();
  await expect(page.locator('#research-notebook .notebook-block')).toHaveCount(2);
  await expect(page.locator('.card-status-band')).toHaveCount(0);
});

test('a card made from other data: the band names it and runs the same analysis on the current data', async ({ page }) => {
  await descriptivesCard(page);
  const csv = ['Score,Group', '1,A', '2,B', '3,A', '4,B'].join('\n');
  await page.locator('.data-menu-file[data-kind="data"]').setInputFiles({ name: 'other.csv', mimeType: 'text/csv', buffer: Buffer.from(csv) });
  await page.getByRole('dialog').getByRole('button', { name: 'Import data' }).click();
  await selectAnalysis(page, 'descriptives');
  await page.locator('#research-notebook .notebook-block-open').first().click();
  const band = page.locator('.card-status-band');
  await expect(band).toHaveAttribute('data-state', 'otherData');
  await expect(band).toContainText('Made from other data (Clinical study sample');
  await expect(page.locator('#research-notebook .notebook-other')).toHaveCount(1);
  await band.getByRole('button', { name: 'Run the same analysis on the current data' }).click();
  await expect(page.locator('#research-notebook .notebook-block')).toHaveCount(2);
  await expect(page.locator('.card-status-band')).toHaveCount(0);
});

test('a deleted column stays in the settings form, struck through under its name', async ({ page }) => {
  const band = await descriptivesCard(page);
  await page.locator('.worksheet-host thead tr:first-child td[data-x="4"]').click({ button: 'right' });
  await page.locator('.jcontextmenu').getByText('Delete column', { exact: true }).click();
  await expect(band).toHaveAttribute('data-state', 'blocked');
  await expect(band).toContainText('the column “Score” is not in the data');
  const picker = page.locator('.options-card .analysis-variable-picker').first();
  await expect(picker.locator('s.variable-missing-name')).toHaveText('Score');
  await expect(picker.locator('.analysis-variable-missing')).toHaveText('This column is not in the current data.');
});

test('a chosen column that is not offered any more is shown by its name, never as another choice, and nothing is calculated', async ({ page }) => {
  await page.goto('/');
  await selectAnalysis(page, 'survival');
  const group = page.locator('#survival-group-variable');
  await group.click();
  await page.locator('#survival-group-variable-listbox [role="option"]').filter({ hasText: 'Treatment group' }).click();
  await expect(group).toContainText('Treatment group');
  const panel = page.locator('.excluded-columns-panel').first();
  await panel.locator('summary').click();
  await panel.getByRole('button', { name: 'Group', exact: true }).click();
  await expect(group).toContainText('Treatment group');
  await expect(page.locator('.options-card')).toContainText('is set not to be used');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.options-card, .analysis-error, [role="alert"]').filter({ hasText: 'Some of the chosen columns cannot be used' }).first()).toBeVisible();
  await expect(page.locator('#research-notebook .notebook-block')).toHaveCount(0);
});

async function importCsv(page, csv) {
  await page.locator('.data-menu-file[data-kind="data"]').setInputFiles({ name: 'other.csv', mimeType: 'text/csv', buffer: Buffer.from(csv) });
  await page.getByRole('dialog').getByRole('button', { name: 'Import data' }).click();
}
const heading = (page) => page.locator('.analysis-worksheet-heading');

test('load the data a card was made from: after a deleted column, and after other data', async ({ page }) => {
  const band = await descriptivesCard(page);
  await page.locator('.worksheet-host thead tr:first-child td[data-x="4"]').click({ button: 'right' });
  await page.locator('.jcontextmenu').getByText('Delete column', { exact: true }).click();
  await expect(band).toHaveAttribute('data-state', 'blocked');
  await band.getByRole('button', { name: 'Load the data it was made from' }).click();
  await page.locator('.app-dialog').getByRole('button', { name: 'Load' }).click();
  await expect(band).toHaveCount(0);
  await expect(page.locator('.app-toast[data-tone="success"]')).toContainText('Loaded the data this card was made from.');

  await importCsv(page, ['Score,Group', '1,A', '2,B'].join('\n'));
  await expect(heading(page)).toContainText('2 rows');
  await selectAnalysis(page, 'descriptives');
  await page.locator('#research-notebook .notebook-block-open').first().click();
  await expect(band).toHaveAttribute('data-state', 'otherData');
  await band.getByRole('button', { name: 'Load the data it was made from' }).click();
  await page.locator('.app-dialog').getByRole('button', { name: 'Load' }).click();
  await expect(heading(page)).toContainText('24 rows');
  await expect(band).toHaveCount(0);
  // Undo goes back to the imported data.
  await page.locator('body').click({ position: { x: 5, y: 5 } });
  await page.keyboard.press('Control+z');
  await expect(heading(page)).toContainText('2 rows');
});

test('match columns: a card runs on data whose column has another name, as a new card', async ({ page }) => {
  await descriptivesCard(page);
  await importCsv(page, ['Points,Team', '10,A', '12,B', '9,A', '15,B'].join('\n'));
  await selectAnalysis(page, 'descriptives');
  await page.locator('#research-notebook .notebook-block-open').first().click();
  const band = page.locator('.card-status-band');
  await expect(band).toHaveAttribute('data-state', 'otherData');
  await expect(band.getByRole('button', { name: 'Run the same analysis on the current data' })).toHaveCount(0);
  await band.getByRole('button', { name: 'Match columns' }).click();
  const dialog = page.locator('.column-mapping-dialog');
  await expect(dialog.getByRole('button', { name: 'Match and compute' })).toBeDisabled();
  await dialog.getByLabel('Column in the current data: Score').selectOption({ label: 'Points' });
  await dialog.getByRole('button', { name: 'Match and compute' }).click();
  await expect(page.locator('#research-notebook .notebook-block')).toHaveCount(2);
  await expect(page.locator('.card-status-band')).toHaveCount(0);
  await expect(page.locator('.rstats-formatted-output').first()).toContainText('11.5');
});

test('a formula written by hand keeps its columns when a column is deleted: in the form, and when the card is run again', async ({ page }) => {
  await page.goto('/');
  await selectAnalysis(page, 'glm');
  const formula = page.locator('#glm-formula');
  await writeFormula(page, 'glm-formula', '`Follow-up` ~ Score');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('#research-notebook .notebook-latest')).toHaveCount(1);
  const estimate = () => page.evaluate(() => window.__rStatsStudioTest.project().notebook[0].result.values.estimate);
  const first = await estimate();
  await page.locator('.worksheet-host thead tr:first-child td[data-x="1"]').click({ button: 'right' });
  await page.locator('.jcontextmenu').getByText('Delete column', { exact: true }).click();
  await expect(page.locator('.worksheet-host thead')).not.toContainText('Subject');
  await expect(formula).toHaveValue('`Follow-up (months)` ~ `Outcome score`');
  await expect(page.locator('#glm-formula-content')).toContainText('Follow-up (months) is explained by Outcome score');
  await page.evaluate(() => window.__rStatsStudioTest.rerun());
  await expect.poll(() => page.evaluate(() => window.__rStatsStudioTest.project().notebook[0].options.glmFormula)).toBe('Follow_x2d_up ~ Score');
  await expect(page.locator('#research-notebook .notebook-latest')).toHaveCount(1);
  expect(await estimate()).toEqual(first);
  await expect(formula).toHaveValue('`Follow-up (months)` ~ `Outcome score`');
});

test('a card calculated by an earlier version says so and offers a rerun', async ({ page }) => {
  await descriptivesCard(page);
  const project = await page.evaluate(() => {
    const { manifest, integrity, ...rest } = window.__rStatsStudioTest.project();
    return { ...rest, notebook: rest.notebook.map((block) => ({ ...block, engineVersion: '1.47.0' })) };
  });
  await page.reload();
  await expect(page.getByRole('status').filter({ hasText: 'Unsaved changes' })).toBeVisible(); // the work is back: only then the file asks
  await page.locator('input.work-menu-file').setInputFiles({ name: 'earlier.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(project)) });
  await page.locator('.app-dialog').getByRole('button', { name: 'Open', exact: true }).click(); // replaces unsaved work
  await selectAnalysis(page, 'descriptives');
  await page.locator('#research-notebook .notebook-block-open').first().click();
  const band = page.locator('.card-status-band');
  await expect(band).toContainText('calculated by an earlier version of the app');
  await band.getByRole('button', { name: 'Rerun this block' }).click();
  await expect(band).toHaveCount(0);
  await expect(page.locator('#research-notebook .notebook-block')).toHaveCount(1);
  await expect(page.locator('.results-card .results-actions')).toBeVisible();
});
