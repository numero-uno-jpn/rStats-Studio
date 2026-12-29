import { expect, test } from '@playwright/test';

const cell = (page, row, column) => page.locator(`[data-cell="${row}:${column}"]`);
async function openDirect(page) {
  await page.goto('/');
  await page.getByRole('tab', { name: 'Direct input' }).click();
  await expect(page.locator('.count-table')).toBeVisible();
}
async function typeCounts(page, counts) {
  for (const [i, row] of counts.entries()) for (const [j, value] of row.entries()) if (value !== '') await cell(page, i, j).fill(String(value));
}
/** Pastes as a browser would, with both kinds of text. */
const paste = (locator, text, html = '') => locator.evaluate((element, [plain, rich]) => {
  const data = new DataTransfer();
  data.setData('text/plain', plain);
  if (rich) data.setData('text/html', rich);
  element.focus();
  element.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true }));
}, [text, html]);

test('typed counts: the settings of the test are offered when they count, and the result follows them', async ({ page }) => {
  await openDirect(page);
  await typeCounts(page, [[12, 5], [3, 14]]);
  await expect(page.locator('#contingency-confidence')).toBeVisible();
  await expect(page.locator('#contingency-alternative')).toHaveCount(0);
  await page.locator('#contingency-test').selectOption('fisher');
  const main = page.locator('[data-table="test"]');
  await expect(main).toContainText('Fisher', { timeout: 15000 });
  const twoSided = await main.textContent();
  await page.locator('#contingency-alternative').selectOption('greater');
  await expect(main).not.toHaveText(twoSided);
  const effects = page.locator('[data-table="effects"]');
  const usual = await effects.textContent();
  await page.locator('#contingency-confidence').fill('0.9');
  await expect(effects).not.toHaveText(usual);
  await expect(effects).toContainText('90%');
});

test('typed counts: the result follows, and only "Keep" makes a card; the card opens the table again', async ({ page }) => {
  await openDirect(page);
  await expect(page.locator('.direct-hint')).toContainText('Type the counts');
  await expect(page.locator('.direct-keep-button')).toBeDisabled();
  // Enter goes down, the right arrow to the next column; the part in use grows and its empty cells show 0.
  await cell(page, 0, 0).click();
  await page.keyboard.type('12');
  await page.keyboard.press('Enter');
  await page.keyboard.type('３');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.type('12');
  await page.keyboard.press('Tab');
  await expect(cell(page, 1, 0)).toHaveValue('3');
  await expect(cell(page, 0, 1)).toHaveAttribute('placeholder', '0');
  await expect(cell(page, 2, 2)).toHaveAttribute('placeholder', '');
  await expect(page.locator('.direct-entry-size')).toContainText('2 rows × 2 columns, n = 27');
  const main = page.locator('[data-table="test"]');
  await expect(main).toContainText('χ²', { timeout: 15000 });
  await cell(page, 0, 1).fill('10');
  await cell(page, -1, 0).fill('cured');
  await cell(page, 0, -1).fill('Drug A');
  await page.keyboard.press('Tab');
  await expect(page.locator('[data-table="counts"]')).toContainText('Drug A (n = 22)');
  await expect(main).toContainText('.038');
  await expect(page.locator('[data-table="effects"]')).toContainText('4.80');
  await expect(page.locator('.notebook-block-list li')).toHaveCount(0);
  await page.locator('#contingency-test').selectOption('chisq');
  await expect(main).toContainText('.036');
  await page.locator('.direct-keep-button').click();
  await expect(page.locator('.notebook-block-list li')).toHaveCount(1);
  await expect(page.locator('.direct-keep-button')).toBeDisabled();

  // Changed afterwards: a new draft, the card stays. Opening the card brings its table back.
  await cell(page, 0, 0).fill('20');
  await page.keyboard.press('Tab');
  await expect(page.locator('.direct-keep-button')).toBeEnabled();
  await page.locator('.direct-entry-clear').click();
  await expect(cell(page, 0, 0)).toHaveValue('');
  await expect(page.locator('.results-card')).toHaveCount(0);

  // The data are still there, and the card does not depend on them.
  await page.getByRole('tab', { name: 'Data', exact: true }).click();
  await expect(page.locator('.data-overview')).toBeVisible();
  await expect(page.locator('.worksheet-host')).toBeVisible();
  await page.locator('.notebook-block-list li button').filter({ hasText: 'Contingency' }).first().click();
  await expect(page.getByRole('tab', { name: 'Direct input' })).toHaveAttribute('aria-selected', 'true');
  await expect(cell(page, 0, 0)).toHaveValue('12');
  await expect(cell(page, 0, -1)).toHaveValue('Drug A');
  await expect(main).toContainText('.036');
  await expect(page.locator('.card-status-band')).toHaveCount(0);
  await expect(page.locator('.analysis-report-input-panel')).toContainText('A table typed by hand');
});

test('pasting: plain numbers go in at once, a table with headings and totals is shown first', async ({ page }) => {
  await openDirect(page);
  await paste(cell(page, 0, 0), '1,234\t10\n3\tx');
  await expect(page.locator('.paste-dialog[open]')).toBeVisible();
  await expect(page.locator('.paste-problem')).toContainText('not a number');
  await expect(page.locator('.paste-take')).toBeDisabled();
  await page.locator('.paste-dialog[open]').getByRole('button', { name: 'Cancel' }).click();
  await paste(cell(page, 0, 0), '1,234\t10\n3\t12');
  await expect(cell(page, 0, 0)).toHaveValue('1234');
  await expect(cell(page, 1, 1)).toHaveValue('12');

  const html = `<table><tr><th rowspan="2">Arm</th><th colspan="2">Outcome</th><th rowspan="2">Total</th></tr><tr><th>Cured</th><th>Not cured</th></tr>
    <tr><td>Drug<sup>a</sup></td><td>12 (55%)</td><td>10 (45%)</td><td>22</td></tr><tr><td>Placebo</td><td>3 (20%)</td><td>12 (80%)</td><td>15</td></tr>
    <tr><td>Total</td><td>15</td><td>22</td><td>37</td></tr></table>`;
  await page.locator('.direct-entry-paste').click();
  await paste(page.locator('.paste-area'), 'ignored', html);
  await expect(page.locator('.paste-taken tbody tr')).toHaveCount(2);
  await expect(page.locator('.paste-taken')).toContainText('Not cured');
  await page.locator('.paste-take').click();
  await expect(page.locator('.paste-dialog[open]')).toBeHidden();
  await expect(cell(page, 0, -1)).toHaveValue('Drug');
  await expect(page.locator('[data-table="test"]')).toContainText('.038', { timeout: 15000 });
});

test('square kinds share the names and refuse other shapes without losing the numbers', async ({ page }) => {
  await openDirect(page);
  await typeCounts(page, [[20, 5, 2], [8, 25, 6]]);
  await page.locator('#direct-kind').selectOption('paired');
  await expect(page.getByText('as many rows as columns')).toBeVisible();
  await expect(page.locator('#direct-kind')).toHaveValue('cross');
  await expect(cell(page, 1, 2)).toHaveValue('6');
  await typeCounts(page, [[], [], [1, 4, 29]]);
  await page.locator('#direct-kind').selectOption('agreement');
  await cell(page, -1, 1).fill('mild');
  await page.keyboard.press('Tab');
  await expect(cell(page, 1, -1)).toHaveValue('mild');
  await expect(page.locator('[data-table="test"]')).toContainText('0.608', { timeout: 15000 });
  await page.locator('#direct-kind').selectOption('paired');
  await expect(page.locator('[data-table="test"]')).toContainText('1.43');
  // The analysis and the data tab find each other from the centre too.
  await page.getByRole('button', { name: 'Use the columns of the data instead' }).click();
  await expect(page.locator('#contingency-row-variable')).toBeVisible();
  await page.getByRole('button', { name: 'Type or paste a table instead' }).click();
  await expect(cell(page, 2, 2)).toHaveValue('29');
});

test('JSON pasted as data is told from CSV and TSV; a broken one is refused with its text kept', async ({ page }) => {
  await page.goto('/');
  await page.locator('.data-menu-button').first().click();
  await page.getByRole('menuitem', { name: 'Paste and import…' }).click();
  await paste(page.locator('.paste-area'), '[{"arm": "A", "score": 1}, {"arm": "B", "sc');
  await expect(page.locator('.paste-problem')).toContainText('looks like JSON');
  await paste(page.locator('.paste-area'), '[{"arm": "A", "score": 1}, {"arm": "B", "score": 2.5}]');
  await expect(page.locator('.import-dialog')).toContainText('JSON');
  await page.getByRole('button', { name: 'Import data' }).click();
  await expect(page.locator('.analysis-worksheet-heading')).toContainText('2 rows · 2 Variables');
});

test('data pasted from the Data menu goes through the import dialog', async ({ page }) => {
  await page.goto('/');
  await page.locator('.data-menu-button').first().click();
  await page.getByRole('menuitem', { name: 'Paste and import…' }).click();
  await paste(page.locator('.paste-area'), 'arm\tscore\nA\t1\nB\t2\nB\t4');
  await page.getByRole('button', { name: 'Import data' }).click();
  await expect(page.locator('.analysis-worksheet-heading')).toContainText('3 rows · 2 Variables');
});

test('typed means: the test follows the number of groups, and the counts wait', async ({ page }) => {
  await openDirect(page);
  await typeCounts(page, [[12, 5], [3, 14]]);
  await page.locator('#direct-kind').selectOption('means');
  await expect(page.locator('.direct-hint')).toContainText('Type the mean');
  await typeCounts(page, [[5.2, 1.1, 20], [6.1]]);
  await expect(page.locator('.direct-hint')).toContainText('Still to fill in for “Group B”: SD, Size (n)');
  await expect(page.locator('.results-card')).toHaveCount(0);
  await typeCounts(page, [[], [6.1, 1.3, 22]]);
  await cell(page, 0, -1).fill('Drug');
  await page.keyboard.press('Tab');
  const main = page.locator('[data-table="test"]');
  await expect(main).toContainText('(Drug − Group B)', { timeout: 15000 });
  await expect(main).toContainText('.020');
  await expect(page.locator('[data-table="effects"]')).toContainText('Cohen’s d');
  await expect(page.locator('.direct-entry-size')).toContainText('Groups: 2, n = 42');
  await expect(page.locator('.result-figures svg').first()).toBeVisible();
  await page.locator('.direct-keep-button').click();
  await expect(page.locator('.notebook-block-list li')).toHaveCount(1);
  // A third group: an analysis of variance, with its own settings.
  await typeCounts(page, [[], [], [7, 1.2, 19]]);
  await expect(page.locator('[data-table="pairs"]')).toContainText('Group C − Drug', { timeout: 15000 });
  await expect(page.locator('#anova-posthoc')).toBeVisible();
  // The counts are as they were, and so are the means afterwards.
  await page.locator('#direct-kind').selectOption('cross');
  await expect(cell(page, 1, 1)).toHaveValue('14');
  await expect(page.locator('#contingency-test')).toBeVisible();
  await page.locator('#direct-kind').selectOption('means');
  await expect(cell(page, 2, 0)).toHaveValue('7');
  // Back to the data and to the card, which brings its two groups.
  await page.getByRole('tab', { name: 'Data', exact: true }).click();
  await expect(page.locator('.worksheet-host')).toBeVisible();
  await page.locator('.notebook-block-list li button').filter({ hasText: 'means, SDs' }).first().click();
  await expect(page.getByRole('tab', { name: 'Direct input' })).toHaveAttribute('aria-selected', 'true');
  await expect(cell(page, 0, -1)).toHaveValue('Drug');
  await expect(cell(page, 2, 0)).toHaveValue('');
  await expect(main).toContainText('.020');
  await expect(page.locator('.card-status-band')).toHaveCount(0);
});

test('means pasted from a paper: groups in columns, and what each number is', async ({ page }) => {
  await openDirect(page);
  await page.locator('#direct-kind').selectOption('means');
  await page.locator('.direct-entry-paste').click();
  await paste(page.locator('.paste-area'), '\tDrug (n = 20)\tPlacebo (n = 22)\nAge, mean (SD)\t5.2 (1.1)\t6.1 (1.3)');
  await expect(page.locator('.paste-groups')).toHaveValue('columns');
  await expect(page.locator('.paste-taken tbody tr')).toHaveText([/Drug5\.21\.120/, /Placebo6\.11\.322/]);
  await page.locator('.paste-roles select').first().selectOption('sd');
  await expect(page.locator('.paste-taken tbody tr').first()).toHaveText('Drug—5.220');
  await page.locator('.paste-roles select').first().selectOption('mean');
  await page.locator('.paste-roles select').nth(1).selectOption('sd');
  await page.locator('.paste-take').click();
  await expect(cell(page, 1, -1)).toHaveValue('Placebo');
  await expect(page.locator('[data-table="test"]')).toContainText('.020', { timeout: 15000 });
  // Numbers alone go in at once.
  await paste(cell(page, 2, 0), '7\t1.2\t19');
  await expect(page.locator('[data-table="pairs"]')).toBeVisible({ timeout: 15000 });
});

test('typed events and totals: one group against a value, two as a contingency table; each kind keeps its numbers', async ({ page }) => {
  await openDirect(page);
  await page.locator('#direct-kind').selectOption('events');
  await expect(page.locator('.direct-hint')).toContainText('Type the events and the total');
  await typeCounts(page, [[12, 20]]);
  const main = page.locator('[data-table="test"]');
  await expect(main).toContainText('comparison with 0.5', { timeout: 15000 });
  await expect(page.locator('#contingency-test')).toHaveCount(0);
  await page.locator('#frequency-test-proportion').fill('0.4');
  await expect(main).toContainText('comparison with 0.4', { timeout: 15000 });
  await page.locator('.direct-keep-button').click();
  await expect(page.locator('.notebook-block-list li')).toHaveCount(1);
  // More events than people; then a second group: the tests of a contingency table.
  await typeCounts(page, [[], [25, 22]]);
  await expect(page.locator('.direct-hint')).toContainText('“Group B” has more events than its total');
  await expect(page.locator('.results-card')).toHaveCount(0);
  await typeCounts(page, [[], [5]]);
  await expect(page.locator('[data-table="effects"]')).toContainText('Risk ratio', { timeout: 15000 });
  await expect(page.locator('#contingency-test')).toBeVisible();
  await expect(page.locator('#frequency-test-proportion')).toHaveCount(0);
  await expect(page.locator('.direct-entry-size')).toContainText('Groups: 2, n = 42');
  // The numbers of one kind do not go into another.
  await page.locator('#direct-kind').selectOption('means');
  await expect(cell(page, 0, 0)).toHaveValue('');
  await typeCounts(page, [[5, 1, 10]]);
  await page.locator('#direct-kind').selectOption('cross');
  await expect(cell(page, 0, 0)).toHaveValue('');
  await page.locator('#direct-kind').selectOption('events');
  await expect(cell(page, 1, 1)).toHaveValue('22');
  // The card brings its one group and its setting back.
  await page.locator('.notebook-block-open').first().click();
  await expect(cell(page, 1, 0)).toHaveValue('');
  await expect(main).toContainText('comparison with 0.4', { timeout: 15000 });
  await expect(page.locator('#frequency-test-proportion')).toHaveValue('0.4');
  await expect(page.locator('.card-status-band')).toHaveCount(0);
});

test('events pasted from a paper: percentages are left out', async ({ page }) => {
  await openDirect(page);
  await page.locator('#direct-kind').selectOption('events');
  await page.locator('.direct-entry-paste').click();
  await paste(page.locator('.paste-area'), '\tDrug (n = 20)\tPlacebo (n = 22)\nCured, n (%)\t12 (60.0)\t5 (22.7)');
  await expect(page.locator('.paste-taken tbody tr')).toHaveText([/Drug1220/, /Placebo522/]);
  await page.locator('.paste-take').click();
  await expect(cell(page, 1, -1)).toHaveValue('Placebo');
  await expect(page.locator('[data-table="effects"]')).toContainText('Drug compared with Placebo', { timeout: 15000 });
});

test('examples: those of the kind that is shown fill the table and its settings; Undo brings both back', async ({ page }) => {
  await openDirect(page);
  await typeCounts(page, [[12, 5], [3, 14]]);
  await page.locator('#contingency-test').selectOption('fisher');
  const choose = async (id) => { await page.getByRole('button', { name: 'Load example' }).click(); await page.locator(`[data-preset="${id}"]`).click(); };
  await choose('cross-opinion');
  await expect(cell(page, 2, 2)).toHaveValue('25');
  await expect(page.locator('#contingency-test')).toHaveValue('auto');
  await expect(page.locator('[data-table="test"]')).toContainText('16.3', { timeout: 15000 });
  await expect(page.locator('.direct-keep-button')).toBeEnabled();
  await page.locator('.app-toast').getByRole('button', { name: 'Undo' }).click();
  await expect(cell(page, 0, 0)).toHaveValue('12');
  await expect(cell(page, 2, 2)).toHaveValue('');
  await expect(page.locator('#contingency-test')).toHaveValue('fisher');
  await page.locator('#direct-kind').selectOption('means');
  await page.getByRole('button', { name: 'Load example' }).click();
  await expect(page.locator('.analysis-preset-item')).toHaveCount(3);
  await page.locator('[data-preset="means-change"]').click();
  await expect(cell(page, 0, 0)).toHaveValue('-4.2');
});

test('Undo of an example is no longer offered once the table is changed', async ({ page }) => {
  await openDirect(page);
  await typeCounts(page, [[12, 5], [3, 14]]);
  await page.getByRole('button', { name: 'Load example' }).click();
  await page.locator('[data-preset="cross-opinion"]').click();
  await expect(cell(page, 2, 2)).toHaveValue('25');
  const undo = page.locator('.app-toast').getByRole('button', { name: 'Undo' });
  await expect(undo).toBeVisible();
  await cell(page, 0, 0).fill('99');
  await expect(undo).toHaveCount(0, { timeout: 2000 });
  await expect(cell(page, 0, 0)).toHaveValue('99');
  await expect(cell(page, 2, 2)).toHaveValue('25');
});
