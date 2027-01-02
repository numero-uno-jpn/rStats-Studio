import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';
import { pickColumn } from './helpers/pick-column.js';

async function setUiLocale(page, locale) {
  await page.locator('.settings-button').click();
  await page.locator('#settings-locale').selectOption(locale);
  await page.locator('.settings-dialog .button-primary').click();
  await expect(page.locator('.settings-dialog')).toBeHidden();
}

// The p-values are off at first: most tests here want them.
async function openTableOne(page, { pValues = true } = {}) {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto('/');
  await page.locator('.centre-view-switch [data-view="table-one"]').click();
  await expect(page.locator('.table-one-builder')).toBeVisible();
  if (!pValues) return;
  const display = page.locator('.table-one-settings > details > summary', { hasText: 'Display' });
  await display.click();
  await page.locator('.table-one-settings').getByRole('checkbox', { name: 'p-values', exact: true }).check();
  await display.click();
}

// The data of the tab are written for a reload: the settings of Table 1 belong to their id.
async function dataKept(page) {
  await expect.poll(() => page.evaluate(() => new Promise((resolve) => {
    const { id } = JSON.parse(sessionStorage.getItem('rStatsStudioTab') ?? '{}');
    const opening = indexedDB.open('rStatsStudioTab');
    opening.onsuccess = () => {
      const db = opening.result;
      const reading = db.transaction('tabs').objectStore('tabs').getKey(id ?? '');
      reading.onsuccess = () => { resolve(Boolean(reading.result)); db.close(); };
    };
  }))).toBe(true);
}

// Copy or save the table in a format, from the menu.
async function exportTable(page, action, format) {
  await page.locator('.table-one-export').click();
  await page.locator(`.table-one-export-menu [data-format="${format}"] [data-action="${action}"]`).click();
  await expect(page.locator('.table-one-export-menu')).toHaveCount(0);
  if (action === 'copy') await expect(page.getByText('Table copied.').last()).toBeVisible();
}

// The table row whose heading is the text, or starts with it followed by a comma ("N" is only the N row).
const startsWith = (text) => new RegExp('^\\s*' + text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(,|$)');
const rowOf = (page, text) => page.locator('.table-one-table tbody tr').filter({ has: page.locator('th', { hasText: startsWith(text) }) });
const lines = (text) => text.split(/\r?\n/).map((line) => line.trimEnd());

test('Table 1: group, add the variables, and read the cells, tests and notes', async ({ page }) => {
  await openTableOne(page);
  await expect(page.locator('.table-one-builder')).toContainText('Add variables to make the table.');
  await pickColumn(page, 'table-one-grouping', 'Treatment group');
  await page.locator('.table-one-builder').getByRole('button', { name: 'Add all' }).click();
  const table = page.locator('.table-one-table');
  await expect(table.locator('thead th')).toHaveText(['', 'Overall', 'Control', 'Treatment', 'p']);
  await expect(rowOf(page, 'N').locator('td')).toHaveText(['24', '12', '12', '']);
  await expect(rowOf(page, 'Age (years), mean (SD)').locator('td').first()).toHaveText(/^\d+\.\d \(\d+\.\d\)$/);
  await expect(rowOf(page, 'Age (years), mean (SD)').locator('td').last()).toHaveText(/^0\.\d{3}a$/);
  await expect(page.locator('.table-one-notes')).toContainText("a Welch's t-test");
  await expect(page.locator('.table-one-notes')).toContainText("Chi-squared test ('N − 1')");

  // A median row: Brunner–Munzel for two groups, with its own mark.
  await page.locator('.table-one-target[data-column] .table-one-target-name', { hasText: 'Age (years)' }).click();
  await page.locator('.table-one-target-details').getByLabel('Summary').selectOption('median');
  await expect(rowOf(page, 'Age (years), median [Q1, Q3]').locator('td').first()).toHaveText(/^\d+(\.\d)? \[\d+(\.\d+)?, \d+(\.\d+)?\]$/);
  await expect(page.locator('.table-one-notes')).toContainText('Brunner–Munzel test');
  await expect(page.locator('.table-one-target-details').getByLabel('Test')).toContainText('Automatic (Brunner–Munzel test)');

  // The marks of another journal, chosen beside the notes; letters are superscripts.
  await page.getByLabel('Marks of the tests').selectOption('letters');
  await expect(page.locator('.table-one-notes sup')).toHaveText(['a', 'b', 'c', 'd'].slice(0, (await page.locator('.table-one-notes > span').count()) - 1));
  await expect(page.locator('.table-one-notes > span').last()).toHaveText('The p-values are calculated row by row and are not adjusted for multiple testing.');
  await expect(rowOf(page, 'Age (years), median [Q1, Q3]').locator('td').last().locator('sup')).toHaveText('a');
  await page.getByLabel('Marks of the tests').selectOption('lancet');
  await expect(page.locator('.table-one-notes')).toContainText('†');
  await expect(page.locator('.table-one-notes sup')).toHaveCount(0);

  // SMD column and its pairs in the tooltip.
  await page.locator('.table-one-settings summary', { hasText: 'Display' }).click();
  await page.getByLabel('SMD (standardized mean difference)', { exact: true }).check();
  await expect(table.locator('thead th').last()).toHaveText('SMD');
  await expect(rowOf(page, 'Outcome score').locator('td').last()).toHaveAttribute('title', /Control vs Treatment: \d/);
});

test('Table 1: copying and the settings kept for the dataset; the words follow the UI language', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await openTableOne(page);
  await pickColumn(page, 'table-one-grouping', 'Treatment group');
  await pickColumn(page, 'table-one-add', 'Outcome score');
  await exportTable(page, 'copy', 'markdown');
  const markdown = await page.evaluate(() => navigator.clipboard.readText());
  expect(lines(markdown)[0]).toBe('|  | Overall | Control | Treatment | p |');
  expect(markdown).toContain('| Outcome score, mean (SD) |');
  await exportTable(page, 'copy', 'tsv');
  expect(lines(await page.evaluate(() => navigator.clipboard.readText()))[0].split('\t')).toEqual(['', 'Overall', 'Control', 'Treatment', 'p']);

  // The settings outlive the view (the sample data get a new id on reload, so switch views instead).
  await page.locator('.centre-view-switch [data-view="overview"]').click();
  await expect(page.locator('.table-one-builder')).toHaveCount(0);
  await page.locator('.centre-view-switch [data-view="table-one"]').click();
  await expect(rowOf(page, 'Outcome score, mean (SD)')).toBeVisible();
  await setUiLocale(page, 'ja');
  await expect(page.locator('.table-one-table thead th').nth(1)).toHaveText('全体');
  await expect(rowOf(page, 'Outcome score, 平均 (SD)')).toBeVisible();
  await expect(page.locator('.table-one-notes')).toContainText('Welch の t 検定');
});

// The wizard: the dialog, one of its cards (by the beginning of its name), and whether a card is in view with its data
// and its choices at once.
const wizard = (page) => page.locator('dialog.table-one-wizard');
const cardOf = (page, name) => wizard(page).locator(`.wizard-card[data-card^="${name}"]`);
async function openWizard(page) {
  await page.locator('.table-one-wizard-open').click();
  await expect(wizard(page)).toBeVisible();
}
const next = (page) => wizard(page).locator('.table-one-wizard-next').click();

test('Table 1 wizard: each card shows the data and asks what is compared; the shape has no say; nothing changes until Apply', async ({ page }) => {
  await openTableOne(page);
  await pickColumn(page, 'table-one-grouping', 'Treatment group');
  await pickColumn(page, 'table-one-add', 'Outcome score');
  await pickColumn(page, 'table-one-add', 'Synthetic ordinal response category');
  await openWizard(page);
  const dialog = wizard(page);
  await expect(dialog).toContainText('Step 1 of 4');
  // The table has rows already, so its choice about p-values is shown.
  await expect(dialog.getByRole('radio', { name: /^With p-values/ })).toBeChecked();
  await next(page);
  await expect(dialog.locator('#table-one-wizard-grouping')).toHaveAttribute('data-value', /.+/);
  await next(page);

  // The first card of a variable: histogram, numbers, what is seen, and the question. Nothing is chosen.
  const shape = cardOf(page, 'shape-');
  await expect(shape.locator('.plot-figure svg[role="img"]')).toHaveCount(1);
  await expect(shape.locator('.wizard-data-table tbody tr')).toHaveText([/Control\s*12\s*0/, /Treatment\s*12\s*0/]);
  await expect(shape.locator('.table-one-wizard-seen')).toContainText('n = 12 in the smallest group');
  await expect(shape.locator('legend')).toHaveText('What should be compared for this variable?');
  await expect(shape.getByRole('radio')).toHaveCount(3);
  await expect(shape.getByRole('radio', { checked: true })).toHaveCount(0);
  await expect(dialog.locator('.wizard-card')).toHaveCount(1);
  await expect(shape).toHaveAttribute('data-state', 'open');
  const openColour = await shape.evaluate((node) => getComputedStyle(node).backgroundColor);
  // The other variable is defined as ordered, so its question counts as answered.
  await expect(dialog.locator('.table-one-wizard-unanswered')).toContainText('not answered yet: 1');
  await expect(dialog.locator('.table-one-skeleton tr.is-current th')).toHaveText('Outcome score, mean (SD)');

  // An answer brings the next card, with its own copy of the data, into view.
  await shape.getByRole('radio', { name: /^Which group tends/ }).check();
  const result = cardOf(page, 'result-');
  await expect(result.getByRole('heading')).toHaveText('Outcome score: Shown as median [Q1, Q3]');
  await expect(result.locator('.plot-figure svg[role="img"]')).toHaveCount(1);
  await expect(result.locator('.table-one-wizard-test')).toHaveText('Test: Brunner–Munzel test');
  await expect(shape).toHaveAttribute('data-state', 'done');
  await expect.poll(() => shape.evaluate((node) => getComputedStyle(node).backgroundColor)).not.toBe(openColour);
  // The whole card, once it has come to rest: its data, the test and the way to another method.
  await expect(result).toBeInViewport({ ratio: 0.99 });
  await expect(shape).not.toBeInViewport({ ratio: 0.99 });
  await expect(result.locator('.table-one-wizard-other summary')).toBeInViewport();
  await expect(result).toBeFocused();
  await expect(dialog.locator('.table-one-skeleton tr.is-current td').last()).toHaveText('Brunner–Munzel test');
  await expect(result).not.toContainText(/p [=<]/);

  // Another answer on the first card replaces the card below it.
  await shape.getByRole('radio', { name: /^The difference between the means/ }).check();
  await expect(result).toHaveCount(1);
  await expect(result.getByRole('heading')).toHaveText('Outcome score: Shown as mean (SD)');
  await expect(result.locator('.table-one-wizard-test')).toHaveText("Test: Welch's t-test");
  // "Not sure": nothing stands out in these values, but the shape has no say in a test.
  await shape.getByRole('radio', { name: /^Not sure/ }).check();
  await expect(result.locator('.table-one-wizard-reason')).toContainText('It was not chosen from the shape of these data');
  await expect(result.getByRole('heading')).toHaveText('Outcome score: Shown as median [Q1, Q3]');
  await expect(result.locator('.table-one-wizard-test')).toHaveText('Test: Brunner–Munzel test');
  await expect(dialog.locator('.wizard-card')).toHaveCount(2);
  await expect(dialog.locator('.table-one-wizard-unanswered')).toHaveCount(0);

  // A categorical variable: its order first, then the counts and the test.
  await next(page);
  await expect(dialog).toContainText('Step 4 of 4');
  await expect(cardOf(page, 'order-').locator('.plot-figure svg[role="img"]')).toHaveCount(1);
  await expect(cardOf(page, 'counts-').locator('.table-one-wizard-test')).toHaveText('Test: Cochran–Armitage trend test');

  // Cancel keeps the table as it was; Apply brings the answers in.
  await dialog.locator('.table-one-wizard-cancel').click();
  await expect(dialog).toBeHidden();
  await expect(page.locator('.table-one-table')).toContainText('Outcome score, mean (SD)');
  await openWizard(page);
  await next(page);
  await next(page);
  await cardOf(page, 'shape-').getByRole('radio', { name: /^Which group tends/ }).check();
  await dialog.locator('.table-one-wizard-apply').click();
  await expect(dialog).toBeHidden();
  await expect(page.locator('.table-one-table')).toContainText('Outcome score, median [Q1, Q3]');
  await expect(page.locator('.table-one-notes')).toContainText('Brunner–Munzel test');
  // Opened again, the answer is still there.
  await openWizard(page);
  await next(page);
  await next(page);
  await expect(cardOf(page, 'shape-').getByRole('radio', { name: /^Which group tends/ })).toBeChecked();
});

test('Table 1 wizard from an empty table: p-values are asked first; without them no test is asked about', async ({ page }) => {
  await openTableOne(page);
  await expect(page.locator('.table-one-wizard-open')).toHaveClass(/ui-button--primary/);
  await openWizard(page);
  const dialog = wizard(page);
  await expect(dialog).toContainText('Step 1 of 2');
  await expect(dialog.getByRole('radio', { checked: true })).toHaveCount(0);
  await expect(dialog.locator('.table-one-wizard-preview')).toHaveCount(0);
  await dialog.getByRole('radio', { name: /^No p-values/ }).check();
  await next(page);
  await pickColumn(page, 'table-one-wizard-grouping', 'Synthetic ordinal response category');
  await expect(dialog.locator('.table-one-wizard-preview')).toBeVisible();
  await expect(dialog.locator('.table-one-wizard-rows')).not.toContainText('Synthetic ordinal response category');
  await dialog.getByRole('checkbox', { name: /Age \(years\)/ }).check();
  await dialog.getByRole('checkbox', { name: /Event indicator/ }).check();
  // Three groups, but no step for their order and no p column.
  await expect(dialog).toContainText('Step 2 of 4');
  await expect(dialog.locator('.table-one-skeleton thead th')).toHaveText(['', 'Overall', 'Low', 'Medium', 'High']);
  await next(page);
  // Only how the row is shown is asked; the recommendation comes from the shape.
  await expect(cardOf(page, 'shape-').locator('legend')).toHaveText('How should this variable be shown?');
  await cardOf(page, 'shape-').getByRole('radio', { name: /^Use the recommendation/ }).check();
  await expect(cardOf(page, 'result-').locator('.table-one-wizard-reason')).toContainText('Recommended from what is seen');
  await expect(cardOf(page, 'result-').getByRole('heading')).toHaveText('Age (years): Shown as mean (SD)');
  await expect(dialog.locator('.table-one-wizard-test')).toHaveCount(0);
  await expect(dialog.locator('[data-choice="test"]')).toHaveCount(0);
  await next(page);
  await expect(cardOf(page, 'counts-').locator('.table-one-wizard-count-table tbody tr')).toHaveCount(2);
  await expect(dialog.locator('.table-one-wizard-test, .table-one-wizard-expected')).toHaveCount(0);
  // p-values wanted after all: a recommendation taken from the shape gives way to the ranks, without going back to the row.
  await dialog.locator('.table-one-wizard-back').click();
  await dialog.locator('.table-one-wizard-back').click();
  await dialog.locator('.table-one-wizard-back').click();
  await dialog.getByRole('radio', { name: /^With p-values/ }).check();
  await expect(dialog.locator('.table-one-skeleton tbody')).toContainText('Age (years), median [Q1, Q3]');
  await expect(dialog.locator('.table-one-skeleton tbody')).toContainText('Kruskal–Wallis');
  await dialog.getByRole('radio', { name: /^No p-values/ }).check();
  await expect(dialog.locator('.table-one-skeleton tbody')).toContainText('Age (years), mean (SD)');
  await dialog.locator('.table-one-wizard-apply').click();
  await expect(page.locator('.table-one-table thead th')).toHaveText(['', 'Overall', 'Low', 'Medium', 'High']);
  await expect(page.locator('.table-one-targets > li')).toHaveCount(2);
  await expect(page.locator('.table-one-wizard-open')).toHaveClass(/ui-button--secondary/);
});

test('Table 1 wizard: applied without answers the rows stay as they are; no grouping means no tests', async ({ page }) => {
  await openTableOne(page);
  await openWizard(page);
  const dialog = wizard(page);
  await dialog.getByRole('radio', { name: /^With p-values/ }).check();
  await next(page);
  await dialog.getByRole('button', { name: 'Select all' }).click();
  await dialog.getByRole('button', { name: 'Clear' }).click();
  await expect(dialog).toContainText('Step 2 of 2');
  await dialog.getByRole('checkbox', { name: /Age \(years\)/ }).check();
  await next(page);
  await expect(cardOf(page, 'shape-').locator('.wizard-data-table tbody th')).toHaveText(['Overall']);
  // p-values are wanted, but there is nothing to compare.
  await expect(cardOf(page, 'shape-').locator('legend')).toHaveText('How should this variable be shown?');
  await expect(dialog.locator('.table-one-wizard-unanswered')).toContainText('1');
  await dialog.locator('.table-one-wizard-apply').click();
  await expect(page.locator('.table-one-table')).toContainText('Age (years), mean (SD)');
});

test('Table 1 wizard: the order is asked only where it changes the test; the other methods fit the table', async ({ page }) => {
  await openTableOne(page);
  await openWizard(page);
  const dialog = wizard(page);
  await dialog.getByRole('radio', { name: /^With p-values/ }).check();
  await next(page);
  await pickColumn(page, 'table-one-wizard-grouping', 'Synthetic ordinal response category');
  await dialog.getByRole('checkbox', { name: /Event indicator/ }).check();
  await expect(dialog).toContainText('Step 2 of 4');
  await next(page);
  // Three groups: their order is asked, their columns highlighted in the form of the table.
  await expect(dialog.getByRole('heading', { name: 'Groups: Synthetic ordinal response category' })).toBeVisible();
  await expect(cardOf(page, 'group').locator('.plot-figure svg[role="img"]')).toHaveCount(1);
  await expect(dialog.locator('.table-one-skeleton thead th.is-current')).toHaveText(['Low', 'Medium', 'High']);
  await dialog.getByLabel('No', { exact: true }).check();
  await next(page);
  // Two levels: no order question; the counts, the expected counts and one test.
  await expect(cardOf(page, 'order-')).toHaveCount(0);
  const counts = cardOf(page, 'counts-');
  await expect(counts.locator('.table-one-wizard-expected')).toContainText('expected count');
  await expect(counts.locator('.table-one-wizard-test')).toHaveText(/^Test: (Fisher's exact test|Chi-squared test \(no continuity correction\))$/);
  await counts.locator('summary').click();
  await expect(counts.locator('.test-choices').getByRole('radio')).toHaveCount(3);
  await expect(counts.locator('.test-choice-badge')).toHaveCount(1);
  await counts.getByRole('radio', { name: 'No test' }).check();
  await expect(counts.locator('.table-one-wizard-test')).toHaveText('Test: No test');
  await expect(dialog.locator('.table-one-skeleton tr.is-current td').last()).toHaveText('');
});

test('Table 1 wizard with the keyboard only; the arrow keys walk through the choices without losing the focus', async ({ page }) => {
  await openTableOne(page);
  await pickColumn(page, 'table-one-grouping', 'Treatment group');
  await pickColumn(page, 'table-one-add', 'Outcome score');
  await page.locator('.table-one-wizard-open').focus();
  await page.keyboard.press('Enter');
  const dialog = wizard(page);
  for (const at of [2, 3]) {
    await dialog.locator('.table-one-wizard-next').focus();
    await page.keyboard.press('Enter');
    await expect(dialog).toContainText(`Step ${at} of 3`);
  }
  const radios = cardOf(page, 'shape-').getByRole('radio');
  await page.keyboard.press('Tab');
  await expect(radios.nth(0)).toBeFocused();
  await page.keyboard.press('Space');
  await expect(cardOf(page, 'result-')).toBeFocused();
  await radios.nth(0).focus();
  await page.keyboard.press('ArrowDown');
  await expect(radios.nth(1)).toBeChecked();
  await expect(cardOf(page, 'result-')).toContainText('median [Q1, Q3]');
  await expect(radios.nth(1)).toBeFocused();
  await dialog.locator('.table-one-wizard-apply').focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.table-one-table')).toContainText('Outcome score, median [Q1, Q3]');
});

test('Table 1 wizard: a new card comes into view in one even movement, and not at all with reduced motion', async ({ page }) => {
  await openTableOne(page);
  await page.setViewportSize({ width: 1280, height: 620 });
  await pickColumn(page, 'table-one-grouping', 'Treatment group');
  await pickColumn(page, 'table-one-add', 'Outcome score');
  await openWizard(page);
  await next(page);
  await next(page);
  const shape = cardOf(page, 'shape-');
  // The scroll position at every frame while an answer is given.
  const record = async (name) => {
    await page.evaluate(() => {
      const body = document.querySelector('.table-one-wizard-body');
      window.positions = [body.scrollTop];
      const until = performance.now() + 900;
      const step = () => { window.positions.push(body.scrollTop); if (performance.now() < until) requestAnimationFrame(step); else window.recorded = true; };
      window.recorded = false;
      requestAnimationFrame(step);
    });
    // Without scrolling the choice into view first, as a click there would.
    await shape.getByRole('radio', { name }).evaluate((node) => node.click());
    await page.waitForFunction(() => window.recorded);
    return page.evaluate(() => window.positions);
  };
  const first = await record(/^Which group tends/);
  expect(first.at(-1)).toBeGreaterThan(first[0] + 50);
  expect(first.every((value, i) => i === 0 || value >= first[i - 1] - 1)).toBe(true);
  expect(new Set(first.map(Math.round)).size).toBeGreaterThan(5);
  // Another answer from here: the card below is replaced without a jump.
  const again = await record(/^The difference between the means/);
  expect(Math.max(...again) - Math.min(...again)).toBeLessThan(30);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('.table-one-wizard-body').evaluate((node) => { node.scrollTop = 0; });
  const calm = await record(/^Which group tends/);
  expect(new Set(calm.map(Math.round)).size).toBeLessThanOrEqual(2);
  expect(calm.at(-1)).toBeGreaterThan(50);
});

test('Table 1: a p-value opens the tests that fit the row; a discouraged one says why; p, notes and settings follow', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await openTableOne(page);
  await pickColumn(page, 'table-one-grouping', 'Treatment group');
  await pickColumn(page, 'table-one-add', 'Outcome score');
  const row = rowOf(page, 'Outcome score, mean (SD)');
  const p = row.getByRole('button', { name: /Outcome score: change the test/ });
  const notes = page.locator('.table-one-notes');
  await p.click();
  const panel = page.getByRole('dialog', { name: 'Outcome score: change the test' });
  await expect(panel.getByRole('radio')).toHaveCount(5);
  await expect(panel.getByRole('radio', { name: "Welch's t-test Recommended" })).toBeChecked();
  await expect(panel.getByRole('radio', { name: "Welch's t-test Recommended" })).toBeFocused();
  await expect(panel.locator('.test-choice-reason')).toHaveCount(0);
  await expect(panel.locator('[data-group="discouraged"]').getByRole('radio')).toHaveCount(2);

  // Advised against, but chosen all the same: the reason appears, and everything follows.
  await panel.getByRole('radio', { name: "Student's t-test" }).check();
  await expect(panel.locator('.test-choice-reason')).toContainText('assumes that both groups have the same variance');
  await expect(notes).toHaveText("a Student's t-test");
  await panel.getByRole('radio', { name: /^Mann–Whitney/ }).check();
  await expect(panel.locator('.test-choice-reason')).toContainText('Brunner–Munzel');
  await expect(notes).toContainText('Mann–Whitney');
  await page.keyboard.press('Escape');
  await expect(panel).toHaveCount(0);
  await expect(p).toBeFocused();
  await page.locator('.table-one-target-name', { hasText: 'Outcome score' }).click();
  const setting = page.locator('.table-one-target-details').getByLabel('Test');
  await expect(setting).toHaveValue('mann-whitney');
  await expect(page.locator('.table-one-against')).toContainText('Not recommended');

  // No test: the place stays as a dash on the screen only, and brings the test back. With the keyboard.
  await p.press('Enter');
  await panel.getByRole('radio', { name: 'No test' }).check();
  await page.keyboard.press('Escape');
  await expect(p).toHaveText('—');
  await exportTable(page, 'copy', 'markdown');
  expect(await page.evaluate(() => navigator.clipboard.readText())).not.toContain('—');
  await p.press('Enter');
  await expect(panel.getByRole('radio', { name: 'No test' })).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ArrowUp');
  await expect(panel.getByRole('radio', { name: "Welch's t-test" })).toBeChecked();
  await expect(setting).toHaveValue('auto');
  await page.keyboard.press('Tab');
  await expect(panel.getByRole('button', { name: 'Close' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(panel).toHaveCount(0);
  await expect(p).toBeFocused();
  await expect(p).toHaveText(/[0-9]a$/);
});

test('Table 1: every format is copied and saved from the menu, also as PNG and SVG; the menu with the keyboard', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await openTableOne(page);
  await pickColumn(page, 'table-one-grouping', 'Treatment group');
  await page.locator('.table-one-builder').getByRole('button', { name: 'Add all' }).click();
  await page.locator('#table-one-marks').selectOption('letters');
  const rows = await page.locator('.table-one-table tbody th').allInnerTexts();
  const save = async (format) => {
    const [download] = await Promise.all([page.waitForEvent('download'), exportTable(page, 'save', format)]);
    return { name: download.suggestedFilename(), data: await readFile(await download.path()) };
  };
  for (const [format, extension, start] of [['tsv', 'tsv', '\ufeff\tOverall\tControl'], ['csv', 'csv', '\ufeff,Overall,Control'], ['markdown', 'md', '|  | Overall |'], ['html', 'html', '<!DOCTYPE html>']]) {
    const { name, data } = await save(format);
    expect(name).toBe('rstats-studio-table-1.' + extension);
    expect(data.toString('utf8').startsWith(start)).toBe(true);
  }
  const png = await save('png');
  expect(png.name).toBe('rstats-studio-table-1.png');
  expect(png.data.subarray(1, 4).toString()).toBe('PNG');
  expect(png.data.readUInt32BE(16)).toBeGreaterThan(800); // twice the table's width
  const svg = (await save('svg')).data.toString('utf8');
  for (const row of rows) expect(svg).toContain(row.trim());
  expect(svg).toContain("Welch's t-test");
  expect(svg).not.toContain('⚠');

  await exportTable(page, 'copy', 'html');
  const html = await page.evaluate(async () => { const [item] = await navigator.clipboard.read(); return { types: item.types, html: await (await item.getType('text/html')).text(), text: await navigator.clipboard.readText() }; });
  expect(html.types).toContain('text/html');
  expect(html.html).toContain('<sup>a</sup>');
  expect(html.text).toContain('<table>');
  await exportTable(page, 'copy', 'png');
  await expect.poll(() => page.evaluate(async () => (await navigator.clipboard.read())[0].types)).toContain('image/png');
  await exportTable(page, 'copy', 'svg');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/^<svg /);
  await exportTable(page, 'copy', 'csv');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/^,Overall,Control/);

  // The keyboard: formats up and down, copy and save left and right.
  const button = page.locator('.table-one-export');
  await button.press('Enter');
  await expect(page.getByRole('menuitem', { name: 'Spreadsheet (tab-separated): Copy' })).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('menuitem', { name: 'SVG image: Save' })).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('menuitem', { name: 'Spreadsheet (tab-separated): Save' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(button).toBeFocused();
});

test('Table 1: a small table is as wide as its content on a wide screen; on a narrow one it scrolls in its frame', async ({ page }) => {
  await openTableOne(page);
  await page.setViewportSize({ width: 1920, height: 900 });
  await pickColumn(page, 'table-one-grouping', 'Treatment group');
  await page.locator('.table-one-builder').getByRole('button', { name: 'Add all' }).click();
  const measure = () => page.locator('.table-one-wrap').evaluate((node) => ({ frame: node.clientWidth, table: node.querySelector('table').offsetWidth, room: node.parentElement.clientWidth }));
  const wide = await measure();
  expect(Math.abs(wide.frame - wide.table)).toBeLessThanOrEqual(2);
  expect(wide.table).toBeLessThan(wide.room - 50);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(async () => { const { frame, table, room } = await measure(); return table > frame && frame <= room; }).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});

test('importing a file while Table 1 is open shows the data overview, without an error', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  await openTableOne(page);
  await page.locator('.data-menu-file[data-kind="data"]').setInputFiles({ name: 'small.csv', mimeType: 'text/csv', buffer: Buffer.from(['arm,age', 'A,61', 'B,55', 'A,70', 'B,48', ''].join(String.fromCharCode(10))) });
  await page.getByRole('dialog').getByRole('button', { name: 'Import data' }).click();
  await expect(page.locator('.data-overview')).toBeVisible();
  await expect(page.locator('.table-one-builder')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Table 1: the headings are dragged to other widths; the other columns stay; double click, keys, reset', async ({ page }) => {
  await openTableOne(page);
  await pickColumn(page, 'table-one-grouping', 'Treatment group');
  await page.locator('.table-one-builder').getByRole('button', { name: 'Add all' }).click();
  const heads = page.locator('.table-one-table thead th');
  const widths = () => heads.evaluateAll((nodes) => nodes.map((node) => Math.round(node.getBoundingClientRect().width)));
  const reset = page.getByRole('button', { name: 'Reset the column widths' });
  await expect(reset).toHaveCount(0);
  // The widths once the values are in the table.
  await expect(heads).toHaveCount(5);
  let last = '';
  await expect.poll(async () => { const now = JSON.stringify(await widths()); const still = now === last; last = now; return still; }, { intervals: [300] }).toBe(true);
  const before = await widths();
  const rowHeights = () => page.locator('.table-one-table tbody tr').evaluateAll((nodes) => nodes.map((node) => node.offsetHeight));
  const heightsBefore = await rowHeights();
  const drag = async (index, by) => {
    const box = await heads.nth(index).getByRole('separator').boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + by, box.y + box.height / 2, { steps: 6 });
    await page.mouse.up();
  };
  const near = (values, expected) => values.forEach((value, index) => expect(Math.abs(value - expected[index]), `column ${index}`).toBeLessThanOrEqual(1));
  await drag(1, 60);
  near(await widths(), before.map((width, index) => width + (index === 1 ? 60 : 0)));
  // Nothing in the other columns goes on to a second line because of it.
  near(await rowHeights(), heightsBefore);
  // The names, narrow: they go on to a second line.
  const height = await rowOf(page, 'Age (years), mean (SD)').evaluate((node) => node.offsetHeight);
  await drag(0, 100 - before[0]);
  expect((await widths())[0]).toBeLessThanOrEqual(101);
  expect(await rowOf(page, 'Age (years), mean (SD)').evaluate((node) => node.offsetHeight)).toBeGreaterThan(height);
  await drag(2, -2000);
  expect((await widths())[2]).toBe(48);
  // Kept while the view is changed.
  const kept = await widths();
  await page.locator('.centre-view-switch [data-view="overview"]').click();
  await page.locator('.centre-view-switch [data-view="table-one"]').click();
  await expect(heads).toHaveCount(5);
  expect(await widths()).toEqual(kept);
  // The width of the content, then with the keys.
  await heads.nth(2).getByRole('separator').dblclick();
  await expect.poll(async () => (await widths())[2]).toBeGreaterThan(70);
  expect(await rowOf(page, 'Outcome score, mean (SD)').locator('td').nth(1).evaluate((node) => node.scrollWidth <= node.clientWidth)).toBe(true);
  const fitted = await widths();
  await heads.nth(2).getByRole('separator').press('ArrowRight');
  expect((await widths())[2]).toBe(fitted[2] + 10);
  await reset.click();
  await expect(reset).toHaveCount(0);
  near(await widths(), before);
});

// Drags a sortable handle onto another item with the mouse, in small steps (Pointer Events).
async function dragHandle(page, handle, target, { after = false } = {}) {
  const from = await handle.boundingBox();
  const to = await target.boundingBox();
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  const y = after ? to.y + to.height * 0.8 : to.y + to.height * 0.2;
  await page.mouse.move(from.x + from.width / 2, (from.y + y) / 2, { steps: 5 });
  await page.mouse.move(from.x + from.width / 2, y, { steps: 5 });
  await page.mouse.up();
}

test('Table 1: rows and levels are reordered by dragging the handle or with Alt+arrows, and the move is announced', async ({ page }) => {
  await openTableOne(page);
  await pickColumn(page, 'table-one-grouping', 'Treatment group');
  for (const name of ['Age (years)', 'Outcome score', 'Follow-up (months)']) await pickColumn(page, 'table-one-add', name);
  const rows = page.locator('.table-one-targets .table-one-target-name');
  await expect(rows).toHaveText(['Age (years)', 'Outcome score', 'Follow-up (months)']);
  await expect(page.locator('.table-one-targets button[aria-label^="Move"]')).toHaveCount(0);
  // Drag the third row's handle above the first.
  const handles = page.locator('.table-one-targets > li > .sortable-handle');
  await dragHandle(page, handles.nth(2), page.locator('.table-one-targets > li').nth(0));
  await expect(rows).toHaveText(['Follow-up (months)', 'Age (years)', 'Outcome score']);
  await expect(page.locator('.table-one-table tbody th')).toHaveText(['N', 'Follow-up (months), mean (SD)', 'Age (years), mean (SD)', 'Outcome score, mean (SD)']);
  await expect(page.locator('.table-one-settings [aria-live="polite"]').filter({ hasText: 'moved' })).toHaveText('Follow-up (months): moved to position 1 of 3.');
  // Keyboard: Alt+↓ on the handle, the focus stays with the item.
  await page.getByRole('button', { name: 'Follow-up (months): drag to reorder' }).focus();
  await page.keyboard.press('Alt+ArrowDown');
  await expect(rows).toHaveText(['Age (years)', 'Follow-up (months)', 'Outcome score']);
  await expect(page.getByRole('button', { name: 'Follow-up (months): drag to reorder' })).toBeFocused();
  await page.keyboard.press('Alt+Home');
  await expect(rows).toHaveText(['Follow-up (months)', 'Age (years)', 'Outcome score']);
  // The grouping's levels: drag Treatment above Control, and the columns follow.
  const levels = page.locator('.table-one-level-list').first();
  await dragHandle(page, levels.locator('.sortable-handle').nth(1), levels.locator('li').nth(0));
  await expect(page.locator('.table-one-table thead th')).toHaveText(['', 'Overall', 'Treatment', 'Control', 'p']);
});

test.describe('on a phone', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  test('Table 1: a row is reordered by dragging its handle with a finger', async ({ page }) => {
    await page.goto('/');
    await page.locator('.centre-view-switch [data-view="table-one"]:visible').first().click();
    await pickColumn(page, 'table-one-grouping', 'Treatment group');
    for (const name of ['Age (years)', 'Outcome score']) await pickColumn(page, 'table-one-add', name);
    const rows = page.locator('.table-one-targets .table-one-target-name');
    await expect(rows).toHaveText(['Age (years)', 'Outcome score']);
    const handle = page.locator('.table-one-targets > li > .sortable-handle').nth(1);
    await handle.scrollIntoViewIfNeeded();
    const from = await handle.boundingBox();
    const to = await page.locator('.table-one-targets > li').nth(0).boundingBox();
    const client = await page.context().newCDPSession(page);
    const point = (x, y) => ({ touchPoints: [{ x, y, id: 1 }] });
    const x = from.x + from.width / 2;
    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', ...point(x, from.y + from.height / 2) });
    for (let step = 1; step <= 8; step += 1) {
      const y = from.y + from.height / 2 + ((to.y + 4) - (from.y + from.height / 2)) * (step / 8);
      await client.send('Input.dispatchTouchEvent', { type: 'touchMove', ...point(x, y) });
    }
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect(rows).toHaveText(['Outcome score', 'Age (years)']);
  });
});

test('dragging near the edge of the pane scrolls it, so an item reaches a place that was out of view; Esc cancels', async ({ page }) => {
  await openTableOne(page);
  await page.setViewportSize({ width: 1280, height: 420 });
  for (const name of ['Age (years)', 'Outcome score', 'Follow-up (months)', 'Treatment group']) await pickColumn(page, 'table-one-add', name);
  const names = page.locator('.table-one-targets .table-one-target-name');
  const centre = page.locator('.centre-pane');
  const scrollTop = () => centre.evaluate((element) => element.scrollTop);
  const last = page.locator('.table-one-targets > li').nth(3);
  const first = page.locator('.table-one-targets > li').nth(0);
  // The first item at the bottom of the pane: the others are below what is visible.
  await first.evaluate((element) => {
    const pane = element.closest('.centre-pane');
    pane.scrollTop += element.getBoundingClientRect().bottom - pane.getBoundingClientRect().bottom + 4;
  });
  const pane = await centre.boundingBox();
  expect((await last.boundingBox()).y).toBeGreaterThan(pane.y + pane.height);
  const before = await scrollTop();
  const drag = async () => {
    const handle = await page.locator('.table-one-targets > li > .sortable-handle').nth(0).boundingBox();
    const x = handle.x + handle.width / 2;
    await page.mouse.move(x, handle.y + handle.height / 2);
    await page.mouse.down();
    await page.mouse.move(x, pane.y + pane.height - 2, { steps: 5 });
    // The pointer stays still: only the pane moves, and it stops at the end of the list.
    await expect.poll(async () => { const box = await last.boundingBox(); return box.y + box.height <= pane.y + pane.height + 1; }).toBe(true);
  };
  await drag();
  const stopped = await scrollTop();
  expect(stopped).toBeGreaterThan(before);
  await page.waitForTimeout(300);
  expect(Math.abs(await scrollTop() - stopped)).toBeLessThanOrEqual(1);
  await page.keyboard.press('Escape');
  await page.mouse.up();
  await expect(names).toHaveText(['Age (years)', 'Outcome score', 'Follow-up (months)', 'Treatment group']);
  await centre.evaluate((element, top) => { element.scrollTop = top; }, before);
  await drag();
  await page.mouse.up();
  await expect(names).toHaveText(['Outcome score', 'Follow-up (months)', 'Treatment group', 'Age (years)']);
});

test('a new table shows no p-values; ticking them brings the column, which is kept for the data', async ({ page }) => {
  await openTableOne(page, { pValues: false });
  await page.locator('#table-one-grouping').click();
  await page.locator('#table-one-grouping-listbox').getByRole('option', { name: /^Treatment group/ }).click();
  await page.locator('.table-one-builder').getByRole('button', { name: 'Add all' }).click();
  const headings = page.locator('.table-one-table thead th');
  await expect(headings.last()).toHaveText('Treatment');
  await expect(page.locator('.table-one-notes')).toHaveCount(0);
  await page.locator('.table-one-settings summary', { hasText: 'Display' }).click();
  await page.locator('.table-one-settings').getByRole('checkbox', { name: 'p-values', exact: true }).check();
  await expect(headings.last()).toHaveText('p');
  await dataKept(page);
  await page.reload();
  await page.locator('.centre-view-switch [data-view="table-one"]').click();
  await expect(headings.last()).toHaveText('p');
});

test('continuous columns: the last choice of "Group by" opens their list; the table follows its order, changed by dragging', async ({ page }) => {
  await openTableOne(page);
  await page.locator('.table-one-builder').getByRole('button', { name: 'Add all' }).click();
  const headings = page.locator('.table-one-table thead th');
  const list = page.locator('.table-one-continuous');
  await expect(headings).toHaveText(['', 'Overall']);
  await expect(list).toHaveCount(0);

  await page.locator('#table-one-grouping').click();
  await page.locator('#table-one-grouping-listbox').getByRole('option').last().click();
  await expect(page.locator('#table-one-grouping')).toHaveText('Use continuous variables as columns');
  await expect(headings).toHaveText(['', 'Overall']);
  // Chosen from below: the order of the list all the same.
  await list.getByRole('checkbox', { name: /^Outcome score/ }).check();
  await list.getByRole('checkbox', { name: /^Age/ }).check();
  await expect(headings).toHaveText(['', 'Overall', 'Age (years)', 'Outcome score']);

  const row = (name) => list.locator('.sortable-item', { hasText: name });
  const from = await row('Age (years)').locator('.sortable-handle').boundingBox();
  const to = await row('Outcome score').boundingBox();
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(from.x + from.width / 2, to.y + to.height - 4, { steps: 8 });
  await page.mouse.up();
  await expect(headings).toHaveText(['', 'Overall', 'Outcome score', 'Age (years)']);

  // The correlation can be chosen.
  const kind = page.locator('#table-one-correlation');
  const cell = rowOf(page, 'Follow-up (months), mean (SD)').locator('td').last();
  await expect(kind).toHaveValue('auto');
  const notes = page.locator('.table-one-notes');
  await expect(notes).toHaveText(/Pearson correlation coefficients/);
  const automatic = await cell.textContent();
  await kind.selectOption('spearman');
  await expect(cell).not.toHaveText(automatic);
  await expect(notes).toHaveText(/Spearman correlation coefficients/);
  await kind.selectOption('pearson');
  await expect(cell).toHaveText(automatic);

  // Kept by the browser, and by the wizard.
  await page.locator('.table-one-wizard-open').click();
  await page.keyboard.press('Escape');
  await expect(headings).toHaveText(['', 'Overall', 'Outcome score', 'Age (years)']);
  await expect(kind).toHaveValue('pearson');
  await page.locator('#table-one-grouping').click();
  await page.locator('#table-one-grouping-listbox').getByRole('option').first().click();
  await expect(headings).toHaveText(['', 'Overall']);
  await expect(list).toHaveCount(0);
});

test('Table 1: the confidence level is any number between 0 and 1', async ({ page }) => {
  await openTableOne(page, { pValues: false });
  await page.locator('.table-one-settings > details > summary', { hasText: 'Display' }).click();
  const level = page.locator('#table-one-confidence');
  await level.fill('0.999');
  await level.press('Tab');
  await level.fill('1');
  await level.press('Tab');
  await expect(level).toHaveAttribute('aria-invalid', 'true');
  await page.locator('.level-input').getByRole('button', { name: '99%' }).click();
  await expect(level).toHaveValue('0.99');
  await expect(level).not.toHaveAttribute('aria-invalid');
});

// Firefox counts the buttons beside the confidence level in the least width of the row. CI has only Chromium: skipped there.
for (const name of ['chromium', 'firefox', 'webkit']) test(`Table 1: the settings stay inside their pane in ${name}`, async ({ playwright, baseURL }) => {
  test.skip(!existsSync(playwright[name].executablePath()), `${name} is not installed`);
  const browser = await playwright[name].launch();
  try {
    for (const width of [1440, 1100]) {
      const page = await browser.newPage({ viewport: { width, height: 860 }, locale: 'de-DE' });
      await page.goto(baseURL);
      await page.locator('.centre-view-switch [data-view="table-one"]:visible').first().click();
      const settings = page.locator('.table-one-settings');
      await expect(settings).toBeVisible();
      await settings.locator('details').evaluateAll((all) => all.forEach((details) => { details.open = true; }));
      await expect(page.locator('#table-one-confidence')).toBeVisible();
      await expect.poll(() => settings.evaluate((pane) => pane.scrollWidth - pane.clientWidth)).toBe(0);
      await page.close();
    }
  } finally { await browser.close(); }
});
