import { test, expect } from '@playwright/test';

async function setUiLocale(page, locale) {
  await page.locator('.settings-button').click();
  await page.locator('#settings-locale').selectOption(locale);
  await page.locator('.settings-dialog .button-primary').click();
  await expect(page.locator('.settings-dialog')).toBeHidden();
}

async function openTableOne(page) {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto('/rStats-Studio/');
  await page.locator('.centre-view-switch [data-view="table-one"]').click();
  await expect(page.locator('.table-one-builder')).toBeVisible();
}

// The table row whose heading is the text, or starts with it followed by a comma ("N" is only the N row).
const startsWith = (text) => new RegExp('^\\s*' + text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(,|$)');
const rowOf = (page, text) => page.locator('.table-one-table tbody tr').filter({ has: page.locator('th', { hasText: startsWith(text) }) });
const lines = (text) => text.split(/\r?\n/).map((line) => line.trimEnd());

test('Table 1: group, add the variables, and read the cells, tests and notes', async ({ page }) => {
  await openTableOne(page);
  await expect(page.locator('.table-one-builder')).toContainText('Add variables to make the table.');
  await page.locator('#table-one-grouping').selectOption({ label: 'Treatment group' });
  await page.locator('.table-one-builder').getByRole('button', { name: 'Add all' }).click();
  const table = page.locator('.table-one-table');
  await expect(table.locator('thead th')).toHaveText(['', 'Overall', 'Control', 'Treatment', 'p']);
  await expect(rowOf(page, 'N').locator('td')).toHaveText(['24', '12', '12', '']);
  await expect(rowOf(page, 'Age (years), mean (SD)').locator('td').first()).toHaveText(/^\d+\.\d \(\d+\.\d\)$/);
  await expect(rowOf(page, 'Age (years), mean (SD)').locator('td').last()).toHaveText(/^0\.\d{3}\*$/);
  await expect(page.locator('.table-one-notes')).toContainText("* Welch's t-test");
  await expect(page.locator('.table-one-notes')).toContainText("Fisher's exact test");

  // A median row: Brunner–Munzel for two groups, with its own mark.
  await page.locator('.table-one-target[data-column] .table-one-target-name', { hasText: 'Age (years)' }).click();
  await page.locator('.table-one-target-details').getByLabel('Summary').selectOption('median');
  await expect(rowOf(page, 'Age (years), median [Q1, Q3]').locator('td').first()).toHaveText(/^\d+(\.\d)? \[\d+(\.\d+)?, \d+(\.\d+)?\]$/);
  await expect(page.locator('.table-one-notes')).toContainText('Brunner–Munzel test');
  await expect(page.locator('.table-one-target-details').getByLabel('Test')).toContainText('Automatic (Brunner–Munzel test)');

  // SMD column and its pairs in the tooltip.
  await page.locator('.table-one-settings summary', { hasText: 'Display' }).click();
  await page.getByLabel('SMD (standardized mean difference)').check();
  await expect(table.locator('thead th').last()).toHaveText('SMD');
  await expect(rowOf(page, 'Outcome score').locator('td').last()).toHaveAttribute('title', /Control vs Treatment: \d/);
});

test('Table 1: copying and the settings kept for the dataset; the words follow the UI language', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await openTableOne(page);
  await page.locator('#table-one-grouping').selectOption({ label: 'Treatment group' });
  await page.locator('#table-one-add').selectOption({ label: 'Outcome score' });
  await page.locator('.table-one-builder').getByRole('button', { name: 'Copy (Markdown)' }).click();
  const markdown = await page.evaluate(() => navigator.clipboard.readText());
  expect(lines(markdown)[0]).toBe('|  | Overall | Control | Treatment | p |');
  expect(markdown).toContain('| Outcome score, mean (SD) |');
  await page.locator('.table-one-builder').getByRole('button', { name: 'Copy (spreadsheet)' }).click();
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

test('Table 1 wizard: the histogram, the questions and the suggestion; nothing changes until Apply', async ({ page }) => {
  await openTableOne(page);
  await page.locator('#table-one-grouping').selectOption({ label: 'Treatment group' });
  await page.locator('#table-one-add').selectOption({ label: 'Outcome score' });
  await page.locator('#table-one-add').selectOption({ label: 'Synthetic ordinal response category' });
  await page.locator('.table-one-wizard-open').click();
  const dialog = page.locator('dialog.table-one-wizard');
  await expect(dialog).toBeVisible();
  // Step 1: the grouping and the rows (kept from the table). Two groups: no step for their order.
  await expect(dialog).toContainText('Step 1 of 3');
  await expect(dialog.getByRole('heading', { name: 'Groups and rows' })).toBeVisible();
  await expect(dialog.locator('#table-one-wizard-grouping')).toHaveValue(/.+/);
  await dialog.locator('.table-one-wizard-next').click();
  // Step 2: a continuous variable, a histogram per group and no normality test.
  await expect(dialog.getByRole('heading', { name: 'Outcome score' })).toBeVisible();
  await expect(dialog.locator('.plot-chart-host svg[role="img"]')).toHaveCount(1);
  // One size for the wizard's charts: 240 high, 1.5 × as wide (not the dialog's width).
  const chartBox = await dialog.locator('.plot-chart-host svg[role="img"]').boundingBox();
  expect([Math.round(chartBox.width), Math.round(chartBox.height)]).toEqual([360, 240]);
  await expect(dialog).toContainText('Control: n = 12, missing 0');
  await expect(dialog.locator('.table-one-wizard-suggestion h4')).toHaveText('Suggestion: mean (SD)');
  // The form of the table: the current row highlighted, no numbers.
  await expect(dialog.locator('.table-one-skeleton tr.is-current th')).toHaveText('Outcome score, mean (SD)');
  await expect(dialog.locator('.table-one-skeleton tr.is-current td').first()).toHaveText('mean (SD)');
  await dialog.getByLabel('A long tail to one side').check();
  await expect(dialog.locator('.table-one-wizard-suggestion h4')).toHaveText('Suggestion: median [Q1, Q3]');
  await expect(dialog.locator('.table-one-skeleton tr.is-current th')).toHaveText('Outcome score, median [Q1, Q3]');
  await expect(dialog.locator('.table-one-skeleton tr.is-current td').last()).toHaveText('Brunner–Munzel test');
  await expect(dialog.locator('.table-one-wizard-suggestion')).toContainText('the median and quartiles describe the middle');
  await expect(dialog.locator('.table-one-wizard-decision').getByLabel('Summary')).toHaveValue('median');
  await dialog.getByLabel('The mean (as usual in my field)').check();
  await expect(dialog.locator('.table-one-wizard-suggestion')).toContainText('the mean and SD may mislead');
  await dialog.getByLabel('The median').check();
  await dialog.locator('.table-one-wizard-next').click();
  // Step 3: a categorical variable with three levels: its order is asked; its expected counts.
  await expect(dialog).toContainText('Step 3 of 3');
  await expect(dialog.locator('.table-one-wizard-question')).toContainText('Do the levels have a natural order');
  await expect(dialog.locator('.table-one-wizard-expected')).toContainText('Expected counts below 5');
  // Cancel keeps the table as it was.
  await dialog.locator('.table-one-wizard-cancel').click();
  await expect(dialog).toBeHidden();
  await expect(page.locator('.table-one-table')).toContainText('Outcome score, mean (SD)');
  // Apply brings the choice into the table.
  await page.locator('.table-one-wizard-open').click();
  await dialog.locator('.table-one-wizard-next').click();
  await dialog.getByLabel('Points on a scale (e.g. pain 0–10, a questionnaire total)').check();
  await dialog.locator('.table-one-wizard-apply').click();
  await expect(dialog).toBeHidden();
  await expect(page.locator('.table-one-table')).toContainText('Outcome score, median [Q1, Q3]');
  await expect(page.locator('.table-one-notes')).toContainText('Brunner–Munzel test');
});

test('Table 1 wizard from an empty table: the first step chooses the grouping and the rows', async ({ page }) => {
  await openTableOne(page);
  const open = page.locator('.table-one-wizard-open');
  await expect(open).toHaveClass(/ui-button--primary/);
  await open.click();
  const dialog = page.locator('dialog.table-one-wizard');
  await expect(dialog).toContainText('Step 1 of 1');
  // Nothing chosen yet: no form of the table; it appears with the first choice.
  await expect(dialog.locator('.table-one-wizard-preview')).toHaveCount(0);
  await dialog.locator('#table-one-wizard-grouping').selectOption({ label: 'Treatment group (2 values)' });
  await expect(dialog.locator('.table-one-wizard-preview')).toBeVisible();
  await expect(dialog.locator('.table-one-wizard-rows')).not.toContainText('Treatment group');
  await dialog.getByRole('checkbox', { name: /Age \(years\)/ }).check();
  await dialog.getByRole('checkbox', { name: /Synthetic ordinal response category/ }).check();
  await expect(dialog).toContainText('Step 1 of 3');
  await expect(dialog.locator('.table-one-skeleton thead th')).toHaveText(['', 'Overall', 'Control', 'Treatment', 'p']);
  await expect(dialog.locator('.table-one-skeleton tbody th')).toHaveText(['N', 'Age (years), mean (SD)', /Synthetic ordinal response category, n \(%\)/, /Low/, /Medium/, /High/]);
  await dialog.getByRole('button', { name: 'Clear' }).click();
  await expect(dialog).toContainText('Step 1 of 1');
  await dialog.getByRole('button', { name: 'Select all' }).click();
  await dialog.locator('.table-one-wizard-apply').click();
  await expect(dialog).toBeHidden();
  await expect(page.locator('.table-one-table thead th')).toHaveText(['', 'Overall', 'Control', 'Treatment', 'p']);
  await expect(page.locator('.table-one-targets > li')).toHaveCount(5);
  await expect(page.locator('.table-one-wizard-open')).toHaveClass(/ui-button--secondary/);
});

test('Table 1 wizard: the order is asked only for three or more groups or levels', async ({ page }) => {
  await openTableOne(page);
  await page.locator('.table-one-wizard-open').click();
  const dialog = page.locator('dialog.table-one-wizard');
  await dialog.locator('#table-one-wizard-grouping').selectOption({ label: 'Synthetic ordinal response category (3 values)' });
  await dialog.getByRole('checkbox', { name: /Event indicator/ }).check();
  await expect(dialog).toContainText('Step 1 of 3');
  await dialog.locator('.table-one-wizard-next').click();
  // Three groups: their order is asked, their columns highlighted in the form of the table.
  await expect(dialog.getByRole('heading', { name: 'Groups: Synthetic ordinal response category' })).toBeVisible();
  await expect(dialog.locator('.table-one-wizard-question')).toContainText('Do the groups have a natural order');
  await expect(dialog.locator('.table-one-skeleton thead th.is-current')).toHaveText(['Low', 'Medium', 'High']);
  await dialog.locator('.table-one-wizard-next').click();
  // A categorical row with two levels: no order question.
  await expect(dialog.getByRole('heading', { name: /Event indicator/ })).toBeVisible();
  await expect(dialog.locator('.table-one-wizard-question')).toHaveCount(0);
});
