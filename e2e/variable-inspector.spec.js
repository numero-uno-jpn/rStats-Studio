import { test, expect } from '@playwright/test';

// Column details (components/VariableInspectorDialog.vue): one dialog, opened from the worksheet's right-click
// menu, the column pickers of the analysis settings and the data overview cards.
// SHOT_DIR (optional) saves screenshots for review.
const dialog = (page) => page.locator('dialog.variable-inspector');
async function shot(page, name) {
  if (process.env.SHOT_DIR) await page.screenshot({ path: `${process.env.SHOT_DIR}/${name}.png` });
}

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto('/');
});

test('the right-click menu opens the details; the summary is of the whole column', async ({ page }) => {
  await page.locator('.worksheet-host thead tr:first-child td[data-x="4"]').click({ button: 'right' });
  await page.locator('.jcontextmenu').getByText('Column details…', { exact: true }).click();
  await expect(dialog(page)).toBeVisible();
  await expect(dialog(page).locator('#variable-inspector-title')).toHaveText('Outcome score');
  await expect(dialog(page).locator('.worksheet-stat-grid')).toContainText('Mean');
  await expect(dialog(page).locator('.worksheet-normality')).toContainText('Shapiro');
  await shot(page, 'inspector-numeric');
  await dialog(page).locator('.variable-missing').scrollIntoViewIfNeeded();
  await shot(page, 'inspector-missing');
  await page.keyboard.press('Escape');
  await expect(dialog(page)).toBeHidden();
});

test('switching the column in the details selects it in the worksheet; a value shows its cell', async ({ page }) => {
  await page.evaluate(() => window.__rStatsStudioTest.inspectSelected());
  await dialog(page).locator('.variable-inspector-columns').getByRole('button', { name: 'Treatment group' }).click();
  await expect(dialog(page).locator('#variable-inspector-title')).toHaveText('Treatment group');
  await expect(dialog(page).locator('.variable-inspector-frequencies')).toContainText('Control');
  await expect.poll(() => page.evaluate(() => window.__rStatsStudioTest.selectedColumn())).toBe('Treatment group');
  await shot(page, 'inspector-categorical');
  await dialog(page).getByRole('button', { name: 'Next column' }).click();
  await expect(dialog(page).locator('#variable-inspector-title')).toHaveText('Age (years)');
  const largest = dialog(page).locator('.variable-inspector-notable[data-kind="max"] .variable-inspector-cell').first();
  await expect(largest).toHaveText('Row 15: 63');
  // The row is shown in the dialog; "Show in the worksheet" closes it and selects the cell.
  await largest.click();
  const row = dialog(page).locator('.variable-inspector-row');
  await expect(row).toContainText('Row 15');
  await expect(row.locator('tr.is-current')).toContainText('63');
  await row.getByRole('button', { name: 'Show in the worksheet' }).click();
  await expect(dialog(page)).toBeHidden();
  await expect(page.locator('.worksheet-host td.highlight-selected')).toHaveText('63');
});

test('a continuous column has four charts with the normal distribution to compare; long lists end in "more"', async ({ page }) => {
  await page.evaluate(() => window.__rStatsStudioTest.inspectSelected());
  await dialog(page).locator('.variable-inspector-columns').getByRole('button', { name: 'Age (years)' }).click();
  for (const name of ['histogram', 'qq', 'box', 'ecdf']) await expect(dialog(page).locator(`.variable-chart-${name} svg`).first()).toBeVisible();
  await expect(dialog(page)).toContainText('Line: the normal distribution with the mean and SD of the data.');
  await shot(page, 'inspector-charts-normal');
  await dialog(page).locator('.variable-distribution-normal').uncheck();
  await expect(dialog(page)).not.toContainText('Line: the normal distribution with the mean and SD of the data.');
  await dialog(page).locator('.variable-distribution-bins').selectOption('fine');
  await expect(dialog(page).locator('.variable-chart-histogram svg').first()).toBeVisible();
  await expect(dialog(page).locator('.worksheet-stat-grid')).toContainText('Variance');
  await shot(page, 'inspector-charts');
  await dialog(page).locator('.variable-inspector-columns').getByRole('button', { name: /Event indicator/ }).click();
  const smallest = dialog(page).locator('.variable-inspector-notable[data-kind="min"]');
  await expect(smallest.locator('.variable-inspector-cell')).toHaveCount(5);
  await expect(smallest.locator('.variable-inspector-more')).toHaveText('… 4 more');
  await expect(dialog(page).locator('.variable-chart-counts svg').first()).toBeVisible();
  await shot(page, 'inspector-counts');
});

test('Previous column is disabled on the first column, Next column on the last', async ({ page }) => {
  await page.evaluate(() => window.__rStatsStudioTest.inspectSelected());
  const columns = dialog(page).locator('.variable-inspector-columns').getByRole('button');
  const previous = dialog(page).getByRole('button', { name: 'Previous column' });
  const next = dialog(page).getByRole('button', { name: 'Next column' });
  await columns.first().click();
  await expect(previous).toBeDisabled();
  await expect(next).toBeEnabled();
  await columns.last().click();
  await expect(next).toBeDisabled();
  await expect(previous).toBeEnabled();
});

test('the chart menu opens inside the details (a modal dialog) and its items work', async ({ page }) => {
  await page.evaluate(() => window.__rStatsStudioTest.inspectSelected());
  const chart = dialog(page).locator('.plot-chart', { has: page.locator('.variable-chart-qq') });
  await chart.locator('.plot-chart-menu-button').click();
  const menu = page.getByRole('menu', { name: 'Chart options' });
  await expect(menu).toBeVisible();
  await expect(dialog(page).locator('.plot-chart-menu')).toHaveCount(1);
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(dialog(page)).toBeVisible();
});

test('definitions are changed in the details and undone like any data change', async ({ page }) => {
  await page.evaluate(() => window.__rStatsStudioTest.inspectSelected());
  await dialog(page).locator('.variable-inspector-columns').getByRole('button', { name: 'Age (years)' }).click();
  await dialog(page).getByLabel('Measurement level').selectOption('ordinal');
  await expect(dialog(page).locator('.variable-inspector-meta')).toContainText('Ordinal');
  await page.keyboard.press('Escape');
  await page.keyboard.press('Control+z');
  await page.evaluate(() => window.__rStatsStudioTest.inspectSelected());
  await expect(dialog(page).locator('.variable-inspector-meta')).toContainText('Continuous');
});

test('a column picker opens the details from a candidate (button or "i") and from its preview', async ({ page }) => {
  // The analysis picker shows in the "Analysis" view: switch to it first.
  if (!(await page.locator('.analysis-picker-button:visible').count())) await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  const button = page.locator('.analysis-picker-button:visible').first();
  if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
  await page.locator('.analysis-picker-panel:visible [data-section="groups"]').click();
  await page.locator('#outcome-variable').click();
  const age = page.locator('#outcome-variable-listbox [role="option"][data-value="age"]');
  await age.locator('.variable-combobox-inspect').click();
  await expect(dialog(page).locator('#variable-inspector-title')).toHaveText('Age (years)');
  await shot(page, 'inspector-from-picker');
  await page.keyboard.press('Escape');
  await expect(page.locator('#outcome-variable')).toHaveAttribute('data-value', 'score', { timeout: 2000 });

  await page.locator('#outcome-variable').focus();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('i');
  await expect(dialog(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await page.locator('.variable-preview-inspect').first().click();
  await expect(dialog(page).locator('#variable-inspector-title')).toHaveText('Outcome score');
});

test('a card of the data overview opens the details', async ({ page }) => {
  await page.locator('.column-overview-grid button').filter({ hasText: 'Follow-up' }).first().click();
  await expect(dialog(page).locator('#variable-inspector-title')).toHaveText('Follow-up (months)');
});

test('a column header sorts the rows: ascending, then descending; the arrow shows the order', async ({ page }) => {
  const ageHeader = page.locator('.worksheet-host thead tr:first-child td[data-x="3"]');
  const sort = ageHeader.locator('.worksheet-header-sort');
  const firstAge = page.locator('.worksheet-host tbody tr:first-child td[data-x="3"]');
  await expect(sort.locator('svg')).toHaveAttribute('data-icon', 'sort');
  await sort.click();
  await expect(firstAge).toHaveText('33');
  await expect(sort.locator('svg')).toHaveAttribute('data-icon', 'sort-up');
  await sort.click();
  await expect(firstAge).toHaveText('63');
  await expect(sort.locator('svg')).toHaveAttribute('data-icon', 'sort-down');
  await expect(sort).toHaveAttribute('aria-label', 'Sort ascending: Age');
  await shot(page, 'worksheet-sorted');
});

test('ordered categories keep their order after the rows are sorted, coloured light to dark', async ({ page }) => {
  const card = page.locator('.column-overview-item').filter({ hasText: 'Synthetic ordinal' });
  await page.locator('.worksheet-host thead tr:first-child td[data-x="3"] .worksheet-header-sort').click();
  await page.locator('.worksheet-host thead tr:first-child td[data-x="3"] .worksheet-header-sort').click();
  await expect(card).toContainText(/Low: 8.*Medium: 8.*High: 8/);
  // Light to dark along the theme's ramp (mixed in oklch), outlined in the light themes.
  const bars = await card.locator('.column-mini-distribution rect').evaluateAll((rects) => rects.map((rect) => ({
    position: rect.style.getPropertyValue('--position'), fill: getComputedStyle(rect).fill, stroke: getComputedStyle(rect).stroke,
  })));
  expect(bars.map((bar) => bar.position)).toEqual(['0%', '50%', '100%']);
  expect(new Set(bars.map((bar) => bar.fill)).size).toBe(3);
  expect(bars.every((bar) => bar.stroke !== 'none')).toBe(true);
  await card.click();
  await expect(dialog(page).locator('.variable-inspector-frequencies tbody tr td:first-child')).toHaveText(['Low', 'Medium', 'High', 'Missing values']);
  await shot(page, 'inspector-ordinal');
});

test('other data can be opened after the explanations in the details were read', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.evaluate(() => window.__rStatsStudioTest.inspectSelected());
  await dialog(page).locator('.variable-inspector-columns').getByRole('button', { name: 'Treatment group' }).click();
  const tips = dialog(page).locator('.info-tip-button');
  await expect(tips).toHaveCount(2);
  for (const nth of [0, 1]) {
    await tips.nth(nth).click();
    await expect(dialog(page).locator('.info-tip-panel.is-open')).toHaveCount(1);
  }
  await page.keyboard.press('Escape');
  await expect(dialog(page).locator('.info-tip-panel.is-open')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(dialog(page)).toBeHidden();
  await page.locator('input[data-kind="data"]').first().setInputFiles({ name: 'other.csv', mimeType: 'text/csv', buffer: Buffer.from('g,x\nA,3\nB,1\nC,2\n') });
  await page.getByRole('button', { name: 'Import data' }).last().click();
  await expect(page.locator('.worksheet-host tbody td[data-x="2"][data-y="0"]')).toHaveText('3');
  expect(errors).toEqual([]);
  // And the details of a column of the new data open.
  await page.evaluate(() => window.__rStatsStudioTest.inspectSelected());
  await expect(dialog(page).locator('#variable-inspector-title')).toBeVisible();
  expect(errors).toEqual([]);
});
