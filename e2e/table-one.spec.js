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
