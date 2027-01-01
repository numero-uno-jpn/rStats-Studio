import { readFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';
import { pickColumn } from './helpers/pick-column.js';

// Table 1 and the chart belong to the work: in its file and its saves (docs/UI_SPECIFICATION.ja.md §103).
const view = (page, name) => page.locator(`.centre-view-switch [data-view="${name}"]:visible`).first();
const status = (page) => page.locator('.work-menu-status');
const tableText = (page) => page.locator('.table-one-table').innerText();

async function open(page) {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.goto('/');
}
async function makeTable(page) {
  await view(page, 'table-one').click();
  await pickColumn(page, 'table-one-grouping', 'Treatment group');
  await page.locator('.table-one-builder').getByRole('button', { name: 'Add all' }).click();
  await expect(page.locator('.table-one-table')).toBeVisible();
}
async function chooseChart(page, kind) {
  await view(page, 'chart').click();
  await expect(page.locator('.chart-builder')).toBeVisible();
  await page.locator('.chart-type-picker-button:visible').click();
  await page.locator(`[data-section="${kind}"]:visible`).first().click();
  await expect(page.locator('.chart-builder')).toHaveAttribute('data-chart-status', 'ready');
  await expect.poll(async () => (await chartOf(page)).kind).toBe(kind);
}
const chartOf = (page) => page.evaluate(() => window.__rStatsStudioTest.project().views.chart);
async function workMenu(page, name) {
  await page.getByRole('button', { name: 'Work menu' }).click();
  await page.getByRole('menu', { name: 'Work menu' }).getByRole('menuitem', { name }).click();
}

test('the project file brings Table 1 and the chart to another browser', async ({ page, browser }) => {
  await open(page);
  await makeTable(page);
  await expect(status(page)).toContainText('Unsaved changes');
  const table = await tableText(page);
  await chooseChart(page, 'scatter');
  const chart = await chartOf(page);
  expect(chart.kind).toBe('scatter');
  const downloading = page.waitForEvent('download');
  await workMenu(page, /Export project/);
  const file = await readFile(await (await downloading).path());

  const other = await (await browser.newContext()).newPage();
  await open(other);
  // Open there with the same data: the settings on the screen are replaced too.
  await view(other, 'table-one').click();
  await other.locator('input.work-menu-file').setInputFiles({ name: 'work.yaml', mimeType: 'application/yaml', buffer: file });
  await expect(other.locator('.table-one-table')).toBeVisible();
  expect(await tableText(other)).toBe(table);
  // Not opened yet, the chart is still part of the work, also after a reload.
  expect(await chartOf(other)).toEqual(chart);
  await view(other, 'chart').click();
  await expect(other.locator('.chart-type-picker-button')).toContainText(/scatter/i);
  await expect(other.locator('.chart-builder')).toHaveAttribute('data-chart-status', 'ready');
  expect(await chartOf(other)).toEqual(chart);
  await expect(status(other)).not.toContainText('Unsaved changes');
  await other.context().close();
});

test('a chart is there again after another view, and opening one is no unsaved change', async ({ page }) => {
  await open(page);
  await chooseChart(page, 'box');
  await expect(status(page)).not.toContainText('Unsaved changes');
  await view(page, 'overview').click();
  await expect(page.locator('.chart-builder')).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => JSON.parse(sessionStorage.getItem('rStatsStudioTabView'))?.lastChart?.kind)).toBe('box');
  page.on('dialog', (dialog) => dialog.accept());
  await page.reload();
  await expect(view(page, 'chart')).toBeVisible();
  await view(page, 'chart').click();
  await expect(page.locator('.chart-type-picker-button')).toContainText(/box/i);
});

test('a saved work brings its own Table 1 back', async ({ page }) => {
  await open(page);
  await makeTable(page);
  await workMenu(page, 'Save in this browser');
  await expect(status(page)).toContainText(/Saved/);
  const table = await tableText(page);
  // A new tab, as the browser: it remembers the table as it was changed after the save.
  await page.locator('.table-one-settings').getByRole('button', { name: 'Remove: ' }).first().click();
  await expect(status(page)).toContainText('Unsaved changes');
  expect(await tableText(page)).not.toBe(table);
  const other = await page.context().newPage();
  await open(other);
  await workMenu(other, /Resume/);
  await expect(status(other)).toContainText(/Saved/);
  await view(other, 'table-one').click();
  await expect(other.locator('.table-one-table')).toBeVisible();
  expect(await tableText(other)).toBe(table);
});

const add = (page, where) => page.locator(`${where} .add-to-report`).click();
const added = (page) => page.evaluate(() => window.__rStatsStudioTest.project().reportItems.map(({ kind, title, figures }) => [kind, title, figures.length]));
const dialogOf = (page) => page.locator('.report-builder-dialog');
const openReport = (page) => page.locator('.notebook-report-button').click();
// The preview is a new page after each change: read again when it is replaced meanwhile.
const headings = (page) => page.frameLocator('.report-preview-frame').locator('.report-section > h2').allTextContents().catch(() => []);

test('Table 1 and two charts are put into a report, arranged, kept and removed', async ({ page }) => {
  await open(page);
  await makeTable(page);
  const cells = (await page.locator('.table-one-table tbody td').allInnerTexts()).filter((text) => /^\d+\.\d \(/.test(text));
  await add(page, '.table-one-builder');
  await expect(page.locator('.app-toast[data-tone="success"]')).toContainText('Added to the report');
  await expect(status(page)).toContainText('Unsaved changes');
  await chooseChart(page, 'scatter');
  await add(page, '.chart-builder');
  await expect.poll(async () => (await added(page)).length).toBe(2);
  await chooseChart(page, 'box');
  await add(page, '.chart-builder');
  await expect.poll(async () => (await added(page)).length).toBe(3);

  // No analysis was run: the report is made of them alone.
  await openReport(page);
  await expect.poll(() => headings(page)).toEqual(['1. Table 1', expect.stringMatching(/^2\. Scatter/), expect.stringMatching(/^3\. Box/)]);
  const preview = page.frameLocator('.report-preview-frame');
  for (const cell of cells) await expect(preview.locator('.paper td', { hasText: cell }).first()).toBeVisible();
  await expect(preview.locator('.report-plot svg')).toHaveCount(2);
  await expect(dialogOf(page).locator('.report-common [data-part]')).toHaveCount(2);
  const handle = dialogOf(page).locator('.report-section-handle').nth(2);
  await handle.focus();
  await page.keyboard.press('Alt+ArrowUp');
  await expect.poll(() => headings(page)).toEqual(['1. Table 1', expect.stringMatching(/^2\. Box/), expect.stringMatching(/^3\. Scatter/)]);
  const downloading = page.waitForEvent('download');
  await dialogOf(page).getByRole('button', { name: 'Download print-ready HTML' }).click();
  const html = await readFile(await (await downloading).path(), 'utf8');
  for (const cell of cells) expect(html).toContain(cell);
  await dialogOf(page).getByRole('button', { name: 'Save report' }).click();
  await page.keyboard.press('Escape');

  // Added after the report was saved: in it when it is opened again.
  await chooseChart(page, 'histogram');
  await add(page, '.chart-builder');
  await expect.poll(async () => (await added(page)).length).toBe(4);
  await openReport(page);
  await expect.poll(() => headings(page)).toHaveLength(4);
  await dialogOf(page).locator('.report-section-toggle', { hasText: 'Histogram' }).click();
  await dialogOf(page).locator('[data-action="remove"]').click();
  await page.locator('dialog[open], [role="alertdialog"]').last().getByRole('button', { name: 'Remove this' }).click();
  await expect.poll(() => headings(page)).toHaveLength(3);
  expect(await added(page)).toHaveLength(3);
});

test('a figure from before the data changed says so; panels are one section; all of it outlives a reload', async ({ page }) => {
  await open(page);
  await chooseChart(page, 'histogram');
  await pickColumn(page, 'chart-option-facetBy', 'Treatment group');
  await expect(page.locator('.chart-panel svg[role="img"]')).toHaveCount(2);
  await add(page, '.chart-builder');
  await expect.poll(() => added(page)).toEqual([['chart', expect.stringMatching(/^Histogram/), 2]]);
  await openReport(page);
  const preview = page.frameLocator('.report-preview-frame');
  await expect(preview.locator('.report-plot figcaption')).toHaveText(['Treatment group: Control', 'Treatment group: Treatment']);
  await expect(preview.locator('.state-note')).toHaveCount(0);
  await page.keyboard.press('Escape');

  // A filter: it changes the data, and charts do not use it.
  await page.locator('#analysis-row-filter-input').fill('Age > 45');
  await page.locator('.row-filter-bar').getByRole('button', { name: 'Apply' }).click();
  await view(page, 'table-one').click();
  await makeTable(page);
  await add(page, '.table-one-builder');
  await expect.poll(async () => (await added(page)).length).toBe(2);
  await page.waitForTimeout(1500);
  page.on('dialog', (dialog) => dialog.accept());
  await page.reload();
  await expect.poll(async () => (await added(page)).length).toBe(2);
  await openReport(page);
  await expect(preview.locator('.state-note')).toHaveText(['Note: the data were changed after this was made.']);
  await expect(preview.locator('.paper-note', { hasText: 'Only the rows that meet this condition: Age > 45' })).toBeVisible();
  await dialogOf(page).locator('.report-section-toggle', { hasText: 'Histogram' }).click();
  await expect(dialogOf(page).locator('.report-source-changed')).toContainText('add it again from its own view');
});
