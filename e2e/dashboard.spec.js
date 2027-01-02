import { test, expect } from '@playwright/test';
import { chooseColumns } from './helpers/choose-columns.js';
import { readFile } from 'node:fs/promises';
import { writeFormula } from './helpers/write-formula.js';
import { readYaml } from '../src/services/yaml.js';

// An error while a part of the page is drawn is only told in the console: that part is then missing without a word.
const drawingErrors = new WeakMap();
test.beforeEach(({ page }) => {
  const errors = [];
  drawingErrors.set(page, errors);
  page.on('console', (message) => { if (message.type() === 'error' && /^(Type|Reference|Range)Error/.test(message.text())) errors.push(message.text()); });
});
test.afterEach(({ page }) => { expect(drawingErrors.get(page)).toEqual([]); });

async function setUiLocale(page, locale) {
  await page.locator('.settings-button').click();
  await page.locator('#settings-locale').selectOption(locale);
  await page.locator('.settings-dialog .button-primary').click();
  await expect(page.locator('.settings-dialog')).toBeHidden();
}

// Drags a sortable handle (components/SortableList.vue) onto another item with the mouse, in small steps, landing
// on the target's first part (before it) or, with `after`, its last part.
async function dragHandle(page, handle, target, { horizontal = false, after = false } = {}) {
  const from = await handle.boundingBox();
  const to = await target.boundingBox();
  const start = { x: from.x + from.width / 2, y: from.y + from.height / 2 };
  const end = horizontal
    ? { x: to.x + to.width * (after ? 0.8 : 0.2), y: start.y }
    : { x: start.x, y: to.y + to.height * (after ? 0.8 : 0.2) };
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move((start.x + end.x) / 2, (start.y + end.y) / 2, { steps: 5 });
  await page.mouse.move(end.x, end.y, { steps: 5 });
  await page.mouse.up();
}

// Analyses are chosen in the analysis picker panel; the data overview comes from the Data menu.
async function openAnalysisPicker(page) {
  // The analysis picker shows in the "Analysis" view: switch to it first.
  if (!(await page.locator('.analysis-picker-button:visible').count())) await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  const button = page.locator('.analysis-picker-button:visible').first();
  if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
  return page.locator('.analysis-picker-panel:visible').first();
}

async function searchAnalyses(page, term) {
  const panel = await openAnalysisPicker(page);
  await panel.getByRole('searchbox').fill(term);
}

// The Data menu (worksheet pane) holds the file, editing and data-view commands.
/** "Export to a text file…" of the Data menu, in a format ('CSV', 'TSV', 'JSON'). */
async function exportText(page, format, { rowNames = false } = {}) {
  await dataMenu(page, 'Export to a text file…');
  const dialog = page.getByRole('dialog', { name: 'Export the data to a text file' });
  await dialog.getByRole('radio', { name: new RegExp('^' + format) }).check();
  if (rowNames) await dialog.getByRole('checkbox', { name: 'Include source row names' }).check();
  await dialog.getByRole('button', { name: 'Export' }).click();
}

/** One of the views above the centre: 'overview', 'chart' or 'table-one'. */
async function showView(page, view) {
  await page.locator(`.centre-view-switch [data-view="${view}"]`).click();
}

async function dataMenu(page, name) {
  await page.getByRole('button', { name: 'Data menu' }).click();
  await page.getByRole('menu', { name: 'Data menu' }).getByRole('menuitem', { name, exact: true }).click();
}

// The Work menu (Research Notebook pane) holds Resume, Save in this browser, Export/Open project file.
async function workMenu(page, name) {
  await page.getByRole('button', { name: 'Work menu' }).click();
  await page.getByRole('menu', { name: 'Work menu' }).getByRole('menuitem', { name, exact: true }).click();
}

// Saves the current work in this browser (IndexedDB) and waits for it to be confirmed.
async function saveInBrowser(page) {
  await workMenu(page, 'Save in this browser');
  await expect(page.locator('.work-menu-status')).toContainText(/Saved/);
}

// "Load example" above the analysis settings: a menu of the analysis's examples.
async function loadExample(page, id) {
  await page.getByRole('button', { name: 'Load example' }).click();
  await page.getByRole('menu', { name: 'Examples for this analysis' }).locator(`[data-preset="${id}"]`).click();
}

async function selectAnalysis(page, section) {
  if (section === 'data') {
    await showView(page, 'overview');
    return;
  }
  const panel = await openAnalysisPicker(page);
  await panel.locator('[data-section="' + section + '"]').click();
}

// Variable pickers are a combobox (button + listbox), not a native <select>.
async function chooseVariable(page, id, value) {
  await page.locator('#' + id).click();
  const list = page.locator('#' + id + '-listbox');
  await expect(list).toBeVisible();
  const option = value.label ? list.getByRole('option').filter({ hasText: value.label }).first() : typeof value === 'object'
    ? list.getByRole('option').nth(value.index)
    : list.locator('[role="option"][data-value="' + value + '"]');
  await option.click();
  await expect(list).toBeHidden();
}

// Undo/Redo are keyboard shortcuts (and the toast's Undo); a focused text field outside the worksheet keeps its own undo.
async function pressUndo(page) {
  await page.evaluate(() => document.activeElement?.blur());
  await page.keyboard.press('Control+z');
}

async function pressRedo(page) {
  await page.evaluate(() => document.activeElement?.blur());
  await page.keyboard.press('Control+y');
}

// The selected Notebook block's title, notes and commands are at the top of the result.
async function openNotes(page) {
  const notes = page.locator('.results-card .notebook-notes');
  if (!(await notes.evaluate((element) => element.open))) await notes.locator('summary').click();
  return notes.locator('textarea');
}

async function expectVariable(page, id, value) {
  await expect(page.locator('#' + id)).toHaveAttribute('data-value', value);
}


async function expectNotebookLatest(notebook) {
  let lastState = 'not checked';
  try {
    await expect.poll(async () => {
      if (await notebook.locator('.notebook-latest').count()) return (lastState = 'latest');
      const error = notebook.locator('.notebook-error').first();
      if (await error.count()) return (lastState = 'error: ' + (await error.getAttribute('title') || await error.innerText()));
      if (await notebook.locator('.notebook-running').count()) return (lastState = 'running');
      if (await notebook.locator('.notebook-stale').count()) return (lastState = 'stale');
      return (lastState = 'no status');
    }, { timeout: 10000 }).toBe('latest');
  } catch (error) {
    throw new Error(`${error.message}\nLast Notebook state: ${lastState}`);
  }
}

// The chart type is chosen in its picker (components/ChartTypeBrowser.vue).
function chartTypeChooser(page) {
  return {
    async selectOption(kind) {
      await page.locator('.chart-type-picker-button:visible').first().click();
      await page.locator('.chart-type-picker-panel:visible').first().locator('[data-section="' + kind + '"]').first().click();
    },
  };
}

test('dashboard renders three panes and initializes the worksheet', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await page.goto('/');
  await expect(page.locator('.data-overview')).toBeVisible();
  await expect(page.locator('.sidebar')).toBeHidden();
  await expect(page.locator('.main-column')).toBeVisible();
  await expect(page.locator('.topbar')).toBeVisible();
  await expect(page.locator('.topbar')).toHaveCSS('position', 'fixed');
  await expect(page.locator('.page-heading')).toBeHidden();
  await expect(page.locator('.worksheet-shell')).toBeVisible();
  await expect(page.locator('.notebook-inspector')).toBeVisible();
  await expect(page.locator('.notebook-inspector')).toHaveAttribute('data-history-pane-host', '');
  await expect(page.getByRole('button', { name: 'Data menu' })).toBeVisible();
  await page.waitForFunction(() => {
    const host = document.querySelector('.worksheet-host');
    return !!host && host.children.length > 0;
  });
  expect(pageErrors).toEqual([]);
});

test('data pane expands to the full workspace and restores the shared three-pane layout', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const frame = page.locator('.app-frame');
  const worksheet = page.locator('.worksheet-shell');
  const history = page.locator('.notebook-inspector .work-menu');
  await expect(history).toBeVisible();
  await page.getByRole('button', { name: 'Expand data area' }).click();
  await expect(frame).toHaveClass(/data-pane-expanded/);
  await expect(worksheet).toBeVisible();
  await expect(history).toBeHidden();
  // The same place now restores; Esc does too.
  await page.getByRole('button', { name: 'Restore three panes' }).click();
  await expect(frame).not.toHaveClass(/data-pane-expanded/);
  await expect(history).toBeVisible();
  await expect(worksheet).toBeVisible();
  await page.getByRole('button', { name: 'Expand data area' }).click();
  await page.locator('body').click({ position: { x: 5, y: 300 } });
  await page.keyboard.press('Escape');
  await expect(frame).not.toHaveClass(/data-pane-expanded/);
});


test('analysis view uses worksheet, central analysis controls, and right Notebook panes', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/');
  await selectAnalysis(page, 'descriptives');

  await expect(page.locator('.app-frame')).toHaveClass(/app-frame-analysis/);
  await expect(page.locator('.analysis-worksheet-pane .worksheet-host')).toBeVisible();
  await expect(page.locator('.analysis-top-nav')).toBeVisible();
  await expect(page.locator('.options-card')).toBeVisible();
  // The results area shows only once there is a result (or an error, or a run under way).
  await expect(page.locator('.results-card')).toHaveCount(0);
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.results-card')).toBeVisible();
  await expect(page.locator('.notebook-inspector')).toBeVisible();

  await page.setViewportSize({ width: 1024, height: 768 });
  await expect(page.locator('.analysis-worksheet-pane')).toBeVisible();
  await expect(page.locator('.options-card')).toBeVisible();
  await expect(page.locator('.results-card')).toBeVisible();
  const notebookToggle = page.locator('.notebook-mobile-toggle');
  await expect(notebookToggle).toBeVisible();
  await notebookToggle.click();
  await expect(page.locator('.notebook-inspector')).toHaveClass(/notebook-open/);
});

test('Notebook report builder saves and reopens an independent report draft', async ({ page }) => {
  await page.goto('/');
  await selectAnalysis(page, 'descriptives');
  await page.getByRole('button', { name: /Run analysis/ }).click();

  const notebook = page.locator('.notebook-inspector');
  await expect(notebook.locator('.notebook-block')).toHaveCount(1);
  await notebook.locator('.notebook-report-button').click();
  const dialog = page.getByRole('dialog', { name: 'Report builder' });
  await expect(dialog).toBeVisible();
  const headerClose = dialog.locator('.report-builder-header').getByRole('button', { name: 'Close' });
  await expect(headerClose).toBeFocused();
  // Once its figures are there, the report can be saved.
  await expect(dialog.getByRole('button', { name: 'Save report' })).toBeEnabled({ timeout: 15000 });
  await page.keyboard.press('Shift+Tab');
  await expect(dialog.getByRole('button', { name: 'Save report' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(headerClose).toBeFocused();
  await dialog.getByLabel('Report title').fill('Primary outcome report');
  await dialog.locator('.report-cover summary').click();
  await dialog.getByLabel('Introduction').fill('This report documents the primary outcome analysis.');
  await expect(dialog.locator('.report-section-editor')).toHaveCount(1);
  await dialog.locator('.report-section-toggle').click();
  await dialog.locator('.report-section-title input').fill('Primary outcome summary');
  await dialog.locator('.report-comment textarea').fill('Review this result in the clinical context.');
  await dialog.getByRole('button', { name: 'Save report' }).click();

  await dialog.locator('.report-builder-header').getByRole('button', { name: 'Close' }).click();
  await expect(dialog).toBeHidden();
  await expect(notebook.locator('.notebook-report-button')).toBeFocused();
  await saveInBrowser(page);
  await page.reload();
  await selectAnalysis(page, 'descriptives');
  const restoredNotebook = page.locator('.notebook-inspector');
  await expect(restoredNotebook.locator('.notebook-block')).toHaveCount(1);
  await restoredNotebook.locator('.notebook-report-button').click();
  await expect(dialog).toBeVisible();
  await expect(dialog.getByLabel('Report title')).toHaveValue('Primary outcome report');
  await expect(dialog.locator('.report-section-toggle')).toContainText('Primary outcome summary');

  await dialog.getByLabel('Report title').fill('Primary outcome report v2');
  await dialog.getByRole('button', { name: 'Save report' }).click();
  await expect(dialog.locator('.report-version-history summary')).toContainText('Version history (1)');
  await dialog.locator('.report-version-history summary').click();
  await dialog.locator('.report-version-history').getByRole('button', { name: 'Restore' }).click();
  await expect(dialog.getByLabel('Report title')).toHaveValue('Primary outcome report');

  await dialog.getByRole('button', { name: 'Delete report' }).click();
  await page.locator('.app-dialog-confirm').click();
  await expect(dialog.locator('.report-saved-select')).toHaveCount(0);
});

test('Notebook blocks are reordered with the handle (Alt+arrows or a drag), announced, with undo/redo', async ({ page }) => {
  await page.goto('/');
  await selectAnalysis(page, 'descriptives');
  await page.getByRole('button', { name: /Run analysis/ }).click();

  const notebook = page.locator('.notebook-inspector');
  await expect(notebook.locator('.notebook-block')).toHaveCount(1);
  await notebook.locator('.notebook-block.active .notebook-block-actions button[aria-label="Duplicate"]').click();
  const blocks = notebook.locator('.notebook-block');
  await expect(blocks).toHaveCount(2);
  const titles = notebook.locator('.notebook-block-open strong');
  const firstTitle = await titles.nth(0).innerText();
  const secondTitle = await titles.nth(1).innerText();

  const handle = notebook.getByRole('button', { name: secondTitle + ': drag to reorder' });
  await handle.focus();
  await page.keyboard.press('Alt+ArrowUp');
  await expect(titles.first()).toHaveText(secondTitle);
  await expect(blocks.first()).toHaveClass(/active/);
  await expect(handle).toBeFocused();
  await expect(notebook.locator('[aria-live="polite"]').filter({ hasText: 'moved' })).toHaveText(secondTitle + ': moved to position 1 of 2.');
  await pressUndo(page);
  await expect(titles.first()).toHaveText(firstTitle);
  await pressRedo(page);
  await expect(titles.first()).toHaveText(secondTitle);
  await dragHandle(page, notebook.locator('.notebook-drag-handle').nth(0), blocks.nth(1), { after: true });
  await expect(titles.first()).toHaveText(firstTitle);
});

test('analysis variable selector exposes an accessible engine-derived distribution preview', async ({ page }) => {
  await page.goto('/');
  await selectAnalysis(page, 'descriptives');

  const select = page.locator('#analysis-variable');
  await expect(select).toBeVisible();
  await expect(select).toHaveAttribute('aria-describedby', 'analysis-variable-preview');
  const preview = page.locator('#analysis-variable-preview');
  await expect(preview).toBeVisible();
  await expect(preview.locator('.column-mini-distribution.is-numeric svg')).toBeVisible();
  await expect(preview.locator('.analysis-variable-preview-metrics')).toContainText('Mean');

  const help = page.locator('.analysis-method-help');
  await expect(help).toBeVisible();
  await help.locator(':scope > summary').focus();
  await page.keyboard.press('Enter');
  await expect(help).toContainText('Summarizes the centre, spread, shape');
  await setUiLocale(page, 'ja');
  await expect(help).toContainText('数値変数の中心、ばらつき');
});

test('worksheet overview lazily renders rStats.js summaries for every column', async ({ page }) => {
  await page.goto('/');
  const overview = page.locator('.column-overview');
  const items = overview.locator('.column-overview-item');
  await expect(items).toHaveCount(7);

  const group = items.filter({ hasText: 'Group' });
  await group.scrollIntoViewIfNeeded();
  await expect(group.locator('.column-mini-distribution.is-categorical svg')).toBeVisible();
  await expect(group.locator('.column-overview-metrics')).toContainText('Unique');

  const age = items.filter({ hasText: 'Age' });
  await age.scrollIntoViewIfNeeded();
  await expect(age.locator('.column-mini-distribution.is-numeric svg')).toBeVisible();
  await expect(age.locator('.column-overview-metrics')).toContainText('Mean');

  const subject = items.filter({ hasText: 'Subject' });
  await subject.scrollIntoViewIfNeeded();
  await expect(subject.locator('.column-overview-status')).toHaveText('—');
});

test('selected categorical columns render engine-derived frequency mini bars', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => {
    const host = document.querySelector('.worksheet-host');
    return !!host && host.children.length > 0;
  });

  const worksheet = page.locator('.worksheet-host');
  await worksheet.getByText('Group', { exact: true }).first().click();
  const groupItem = page.locator('.column-overview-item').filter({ hasText: 'Treatment group' });
  await groupItem.scrollIntoViewIfNeeded();
  const categorical = groupItem.locator('.column-mini-distribution.is-categorical');
  await expect(categorical.locator('svg[role="img"]')).toHaveAttribute('aria-label', /Treatment group/);
  await expect(categorical.locator('rect').first()).toBeVisible();
  await expect(categorical.locator('rect').first()).toHaveCSS('fill', 'rgb(29, 78, 216)'); // --theme-chart-categorical (standard theme)

  await worksheet.getByText('Score', { exact: true }).first().click();
  const scoreItem = page.locator('.column-overview .column-overview-item').filter({ hasText: 'Outcome score' });
  await scoreItem.scrollIntoViewIfNeeded();
  const numeric = scoreItem.locator('.column-mini-distribution.is-numeric');
  await expect(numeric.locator('svg[role="img"]')).toHaveAttribute('aria-label', /Outcome score/);
  await expect(numeric.locator('rect').first()).toBeVisible();
});

test('data workspace exports UTF-8 CSV and TSV downloads', async ({ page }) => {
  await page.goto('/');
  await selectAnalysis(page, 'data');

  const [csvDownload] = await Promise.all([
    page.waitForEvent('download'),
    exportText(page, 'CSV'),
  ]);
  expect(csvDownload.suggestedFilename()).toBe('rstats-studio-data.csv');
  const csvText = await readFile(await csvDownload.path(), 'utf8');
  expect(csvText.charCodeAt(0)).toBe(0xfeff);
  expect(csvText).toContain('Subject,Group,Age,Score');

  const [tsvDownload] = await Promise.all([
    page.waitForEvent('download'),
    exportText(page, 'TSV'),
  ]);
  expect(tsvDownload.suggestedFilename()).toBe('rstats-studio-data.tsv');
  const tsvText = await readFile(await tsvDownload.path(), 'utf8');
  expect(tsvText.charCodeAt(0)).toBe(0xfeff);
  expect(tsvText).toContain('Subject\tGroup\tAge\tScore');
});

test('CSV import opens a preview and replaces the worksheet only after confirmation', async ({ page }) => {
  await page.goto('/');
  const csv = [
    'row_name;patient_code;score;group',
    'case-A;A001;1;Control',
    'case-B;A002;2;Control',
    'case-C;A003;3;Control',
    'case-D;B001;4;Treatment',
    'case-E;B002;5;Treatment',
    'case-F;B003;6;Treatment',
  ].join('\n');
  await page.locator('.data-menu-file[data-kind="data"]').setInputFiles({
    name: 'clinical-fixture.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from(csv),
  });
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText('6 rows');
  await page.locator('.import-settings > summary').click();
  await page.locator('.import-advanced > summary').click();
  await page.locator('#import-options-json').fill('{invalid');
  await dialog.getByRole('button', { name: 'Apply settings and refresh preview' }).click();
  await expect(dialog.locator('.import-settings-error')).toBeVisible();
  await page.locator('#import-options-json').fill('{}');
  await dialog.getByRole('button', { name: 'Apply settings and refresh preview' }).click();
  await expect(dialog.locator('.import-settings-error')).toHaveCount(0);
  await page.locator('#import-options-json').fill('{"delimited":{"sep":";","rowNames":1,"encoding":"UTF-8"}}');
  const readerControls = dialog.locator('.import-reader-controls');
  await expect(readerControls.locator('select').first()).toHaveValue(';');
  await expect(readerControls.locator('input[type="number"]')).toHaveValue('1');
  await readerControls.locator('select').first().selectOption(',');
  await expect(page.locator('#import-options-json')).toHaveValue(/"sep":\s*","/);
  await readerControls.locator('select').first().selectOption(';');
  await expect(page.locator('#import-options-json')).toHaveValue(/"sep":\s*";"/);
  await dialog.getByRole('button', { name: 'Apply settings and refresh preview' }).click();
  await expect(dialog.locator('.preview-summary').first()).toContainText(/3 variables/i);
  await expect(dialog).toContainText('patient_code');
  await dialog.getByRole('button', { name: 'Import data' }).click();
  await expect(dialog).toBeHidden();
  await expect(page.locator('.analysis-worksheet-heading')).toContainText('6 rows');
  await page.waitForFunction(() => {
    const host = document.querySelector('.worksheet-host');
    return !!host && host.textContent.includes('score');
  });
  await saveInBrowser(page);
  const project = await page.evaluate(() => window.__rStatsStudioTest.project());
  expect(project.dataset.importMetadata.options.delimited.sep).toBe(';');
  expect(project.dataset.importMetadata.options.delimited.rowNames).toBe(1);
  expect(project.dataset.rows.map((row) => row.__sourceRowName)).toEqual(['case-A','case-B','case-C','case-D','case-E','case-F']);
  await page.locator('.worksheet-host').getByText('patient_code', { exact: true }).click();
  await page.evaluate(() => window.__rStatsStudioTest.inspectSelected());
  const provenance = page.locator('dialog.variable-inspector .import-provenance');
  await expect(provenance).toContainText('Import provenance');
  await expect(provenance).toContainText('case-A');
  await page.keyboard.press('Escape');
  const [rowNameCsvDownload] = await Promise.all([
    page.waitForEvent('download'),
    exportText(page, 'CSV', { rowNames: true }),
  ]);
  const rowNameCsv = await readFile(await rowNameCsvDownload.path(), 'utf8');
  expect(rowNameCsv).toContain(',patient_code,score,group');
  expect(rowNameCsv).toContain('case-A,A001,1,Control');
  const [rowNameTsvDownload] = await Promise.all([
    page.waitForEvent('download'),
    exportText(page, 'TSV', { rowNames: true }),
  ]);
  const rowNameTsv = await readFile(await rowNameTsvDownload.path(), 'utf8');
  expect(rowNameTsv).toContain('\tpatient_code\tscore\tgroup');
  expect(rowNameTsv).toContain('case-A\tA001\t1\tControl');
});


test('XLSX fixture preserves date metadata and exposes numeric date reader mode', async ({ page }) => {
  await page.goto('/');
  const base64 = await readFile(new URL('../tests/fixtures/reader/clinical.xlsx.base64', import.meta.url), 'utf8');
  await page.locator('.data-menu-file[data-kind="data"]').setInputFiles({
    name: 'clinical-fixture.xlsx',
    mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    buffer: Buffer.from(base64.trim(), 'base64'),
  });
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText('3 rows');
  await expect(dialog).toContainText('visit_date');
  await dialog.locator('.import-settings > summary').click();
  await dialog.locator('.import-advanced > summary').click();
  const dateMode = dialog.locator('.import-reader-controls select').first();
  await expect(dateMode).toHaveValue('iso');
  await dateMode.selectOption('number');
  await expect(page.locator('#import-options-json')).toHaveValue(/"dates":\s*"number"/);
  await dialog.getByRole('button', { name: 'Apply settings and refresh preview' }).click();
  await dialog.getByRole('button', { name: 'Import data' }).click();
  await expect(dialog).toBeHidden();
  await saveInBrowser(page);
  const project = await page.evaluate(() => window.__rStatsStudioTest.project());
  const dateVariable = project.dataset.variables.find((variable) => variable.name === 'visit_date');
  expect(dateVariable).toBeTruthy();
  expect(['number', 'integer']).toContain(dateVariable.type);
  expect(project.dataset.rows.every((row) => typeof row.visit_date === 'number')).toBe(true);
  expect(project.dataset.importMetadata.options.xlsx.dates).toBe('number');
});

test('merged cells of an Excel sheet are said before the import, for the chosen sheet, and their values stay as read', async ({ page }) => {
  await page.goto('/');
  const base64 = await readFile(new URL('../tests/fixtures/reader/merged.xlsx.base64', import.meta.url), 'utf8');
  await page.locator('.data-menu-file[data-kind="data"]').setInputFiles({ name: 'merged.xlsx', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', buffer: Buffer.from(base64.trim(), 'base64') });
  const dialog = page.getByRole('dialog');
  await expect(dialog.locator('.import-warnings')).toContainText('merged cells (A2:A3, A4:A5)');
  await dialog.locator('.import-sheet-select select').selectOption('Plain');
  await expect(dialog.locator('.import-warnings')).toHaveCount(0);
  await dialog.locator('.import-sheet-select select').selectOption('Visits & notes');
  await expect(dialog.locator('.import-warnings')).toContainText('A4:A5');
  await dialog.getByRole('button', { name: 'Import data' }).click();
  await expect(dialog).toBeHidden();
  const { dataset } = await page.evaluate(() => window.__rStatsStudioTest.project());
  expect(dataset.rows.map(({ group }) => group || null)).toEqual(['A', null, 'B', null]);
});

test('ISO date cells are localized for display while the stored data stays unchanged', async ({ page }) => {
  await page.goto('/');
  const base64 = await readFile(new URL('../tests/fixtures/reader/clinical.xlsx.base64', import.meta.url), 'utf8');
  await page.locator('.data-menu-file[data-kind="data"]').setInputFiles({
    name: 'clinical-fixture.xlsx',
    mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    buffer: Buffer.from(base64.trim(), 'base64'),
  });
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Import data' }).click();
  await expect(dialog).toBeHidden();

  const worksheet = page.locator('.worksheet-host');
  await expect(worksheet).toContainText('Jan 2, 2024');
  await saveInBrowser(page);
  const project = await page.evaluate(() => window.__rStatsStudioTest.project());
  const dateVariable = project.dataset.variables.find((variable) => variable.name === 'visit_date');
  expect(['date', 'datetime']).toContain(dateVariable.source.type);
  expect(project.dataset.rows[0].visit_date).toBe('2024-01-02');

  await setUiLocale(page, 'ja');
  const localizedWorksheetText = await worksheet.innerText();
  expect(localizedWorksheetText.includes('2024年1月2日') || localizedWorksheetText.includes('2024/01/02')).toBe(true);
  const savedAgain = await page.evaluate(() => window.__rStatsStudioTest.project());
  expect(savedAgain.dataset.rows[0].visit_date).toBe('2024-01-02');
});

test('locale selector changes the interface language and mobile navigation opens', async ({ page }) => {
  await page.goto('/');
  await setUiLocale(page, 'ja');
  await expect(page.locator('.analysis-worksheet-heading')).toContainText('24 行');
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('.mobile-menu')).toBeVisible();
  const menuButton = page.locator('.mobile-menu');
  const navigation = page.locator('#primary-navigation');
  await expect(menuButton).toHaveAttribute('aria-expanded', 'false');
  await expect(menuButton).toHaveAttribute('aria-controls', 'primary-navigation');
  await expect(navigation).toBeVisible();
  await expect(navigation).toHaveAttribute('aria-label', 'ナビゲーションを開く');
  await expect(page.locator('.skip-link')).toHaveText('メインコンテンツへスキップ');
  await menuButton.click();
  await expect(menuButton).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('.sidebar')).toHaveClass(/sidebar-open/);
  await expect(page.locator('.sidebar .nav-item').first()).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(navigation.locator('button').last()).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.locator('.sidebar .nav-item').first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(menuButton).toHaveAttribute('aria-expanded', 'false');
  await expect(menuButton).toBeFocused();
  await expect(page.locator('.sidebar')).not.toHaveClass(/sidebar-open/);
});

test('worksheet controls add a variable, rename it, and preserve the project locally', async ({ page }) => {
  await page.goto('/');
  const workspace = page.locator('.analysis-worksheet-heading');
  await expect(workspace).toContainText(/7 Variables/);

  await dataMenu(page, 'Add variable');
  await expect(workspace).toContainText(/8 Variables/);

  await page.evaluate(() => window.__rStatsStudioTest.inspectSelected());
  const variableName = page.locator('dialog.variable-inspector .inspector-input');
  await expect(variableName).toHaveValue('Variable 8');
  await variableName.fill('Notes');
  await variableName.press('Tab');
  await expect(variableName).toHaveValue('Notes');
  await page.keyboard.press('Escape');

  await saveInBrowser(page);
  await page.reload();
  await expect(workspace).toContainText(/8 Variables/);
  await expect(page.locator('.worksheet-host')).toContainText('Notes');
});

test('add-row action updates the canonical dataset row count', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => {
    const host = document.querySelector('.worksheet-host');
    return !!host && host.children.length > 0;
  });
  const workspace = page.locator('.analysis-worksheet-heading');
  await expect(workspace).toContainText('24 rows');
  await dataMenu(page, 'Add row');
  await expect(workspace).toContainText('25 rows');
});

test('the worksheet pane is resized by dragging its edge or with the arrow keys, and keeps its width', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto('/');
  const edge = page.getByRole('separator', { name: 'Resize the worksheet pane' });
  const pane = page.locator('.analysis-worksheet-pane');
  await expect(edge).toHaveAttribute('aria-valuenow', '360');
  const before = (await pane.boundingBox()).width;
  const box = await edge.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + 200);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 120, box.y + 200, { steps: 5 });
  await page.mouse.up();
  await expect(edge).toHaveAttribute('aria-valuenow', '480');
  await expect.poll(async () => (await pane.boundingBox()).width).toBeGreaterThan(before + 100);
  await edge.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(edge).toHaveAttribute('aria-valuenow', '464');
  await page.reload();
  await expect(page.getByRole('separator', { name: 'Resize the worksheet pane' })).toHaveAttribute('aria-valuenow', '464');
});

test('the centre view switch: Data overview, Chart and Analysis; the analysis picker only in Analysis', async ({ page }) => {
  await page.goto('/');
  const views = page.getByRole('group', { name: 'View' });
  const overview = views.getByRole('button', { name: 'Data overview' });
  const chart = views.getByRole('button', { name: 'Chart', exact: true });
  const analysis = views.getByRole('button', { name: 'Analysis', exact: true });
  await expect(overview).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.analysis-picker-button')).toHaveCount(0);
  await chart.click();
  await expect(page.locator('.chart-builder')).toBeVisible();
  await expect(chart).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.chart-type-picker-button')).toHaveCount(1);
  // No analysis chosen yet: "Analysis" opens the picker; the chart type picker gives way to it.
  await analysis.click();
  await expect(analysis).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.chart-type-picker-button')).toHaveCount(0);
  await expect(page.locator('.analysis-picker-panel:visible')).toHaveCount(1);
  // Closed without a choice: back to the chart, which the centre still shows.
  await page.keyboard.press('Escape');
  await expect(page.locator('.analysis-picker-panel')).toHaveCount(0);
  await expect(chart).toHaveAttribute('aria-pressed', 'true');
  await expect(analysis).toHaveAttribute('aria-pressed', 'false');
  await expect(analysis).toBeFocused();
  await analysis.click();
  await page.locator('.analysis-picker-panel:visible').first().locator('[data-section="descriptives"]').click();
  await expect(page.locator('.options-card')).toBeVisible();
  await expect(analysis).toHaveAttribute('aria-pressed', 'true');
  await overview.click();
  await expect(page.locator('.data-overview')).toBeVisible();
  await expect(page.locator('.analysis-picker-button')).toHaveCount(0);
  // Back to the analysis chosen before.
  await analysis.click();
  await expect(page.locator('.analysis-picker-button')).toContainText('Descriptive');
});

test('the expand buttons stay in view while their pane scrolls, also in the expanded pane', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 420 });
  await page.goto('/');
  // The chart builder is longer than the pane, expanded or not.
  await showView(page, 'chart');
  await expect(page.locator('.chart-plot svg').first()).toBeVisible();
  const scrollToEnd = (name) => page.getByRole('button', { name }).evaluate((button) => {
    let node = button.parentElement;
    while (node && !(/(auto|scroll)/.test(getComputedStyle(node).overflowY) && node.scrollHeight > node.clientHeight + 20)) node = node.parentElement;
    if (node) node.scrollTop = node.scrollHeight;
    return node?.scrollTop ?? 0;
  });
  for (const expand of ['Expand data area', 'Expand analysis area']) {
    const button = page.getByRole('button', { name: expand });
    const before = await button.boundingBox();
    expect(await scrollToEnd(expand)).toBeGreaterThan(0);
    // At the same place, and not covered (the click reaches it).
    expect(Math.abs((await button.boundingBox()).y - before.y)).toBeLessThanOrEqual(1);
    await button.click();
    const restore = page.getByRole('button', { name: 'Restore three panes' });
    await expect(restore).toBeVisible();
    expect(await scrollToEnd('Restore three panes')).toBeGreaterThan(0);
    await expect(restore).toBeInViewport({ ratio: 1 });
    await restore.click();
    await expect(button).toBeVisible();
  }
});

test('a long change history scrolls on its own and leaves the panes in view', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('/');
  for (let i = 0; i < 4; i += 1) await dataMenu(page, 'Add row');
  await dataMenu(page, 'Change history');
  const panel = page.locator('.dataset-history-panel');
  expect(await panel.evaluate((element) => element.scrollHeight > element.clientHeight)).toBe(true);
  await expect(page.getByRole('button', { name: 'Expand data area' })).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole('button', { name: 'Expand analysis area' })).toBeInViewport({ ratio: 1 });
  await panel.locator('.dataset-audit-list > li').last().scrollIntoViewIfNeeded();
  await expect(panel.locator('.dataset-audit-list > li').last()).toBeInViewport();
});

test('the analysis pane expands to the whole workspace and restores the three panes', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  const frame = page.locator('.app-frame');
  const worksheet = page.locator('.worksheet-shell');
  const inspector = page.locator('.app-frame > .inspector .work-menu');
  const centre = page.locator('.centre-pane');
  const before = (await centre.boundingBox()).width;
  await expect(page.locator('.pane-toggle-controls')).toHaveCount(0);
  await page.getByRole('button', { name: 'Expand analysis area' }).click();
  await expect(frame).toHaveClass(/centre-pane-expanded/);
  await expect(worksheet).toBeHidden();
  await expect(inspector).toBeHidden();
  await expect.poll(async () => (await centre.boundingBox()).width).toBeGreaterThan(before + 500);
  await page.getByRole('button', { name: 'Restore three panes' }).click();
  await expect(frame).not.toHaveClass(/centre-pane-expanded/);
  await expect(worksheet).toBeVisible();
  await expect(inspector).toBeVisible();
});

test('the analysis dialog shows the common analyses, searches by research intent and works from the keyboard', async ({ page }) => {
  await page.goto('/');
  const panel = await openAnalysisPicker(page);
  await expect(panel.locator('.browser-group')).toHaveCount(12);
  await expect(panel.locator('[data-section="groups"]')).toContainText('Two groups or more');
  const search = panel.getByRole('searchbox');
  await expect(search).toBeFocused();
  await search.fill('mean difference');
  await expect(panel.locator('[data-section="groups"]')).toHaveCount(1);
  await expect(panel.locator('[data-section="frequencies"]')).toHaveCount(0);
  await search.fill('');
  await page.keyboard.press('ArrowDown');
  await expect(panel.locator('[data-section="descriptives"]')).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page.locator('.options-card h2')).toHaveText('Frequencies');
  await openAnalysisPicker(page);
  await page.keyboard.press('Escape');
  await expect(page.locator('.analysis-picker-panel')).toHaveCount(0);
  await expect(page.locator('.analysis-picker-button:visible').first()).toBeFocused();
  // The data overview replaces the analysis in the centre; choosing an analysis brings it back.
  await showView(page, 'overview');
  await expect(page.locator('.data-overview')).toBeVisible();
  await expect(page.locator('.options-card')).toHaveCount(0);
  await selectAnalysis(page, 'frequencies');
  await expect(page.locator('.options-card h2')).toHaveText('Frequencies');
});


test('frequency analysis renders a structured table with valid and missing counts', async ({ page }) => {
  await page.goto('/');
  await setUiLocale(page, 'en');
  await searchAnalyses(page, 'frequency table');
  const sidebar = page.locator('.sidebar');
  await selectAnalysis(page, 'frequencies');
  await chooseVariable(page, 'frequency-variable', 'group');
  await page.locator('.run-button').click();

  const table = page.locator('[data-table="frequencies"]');
  await expect(table).toBeVisible();
  await expect(table.locator('tbody tr')).toHaveCount(2);
  await expect(table).toContainText('Control');
  await expect(table).toContainText('Treatment');
  await expect(table).toContainText('12');
  await expect(table).toContainText('50');
  const summary = page.locator('.frequency-results-summary');
  await expect(summary).toContainText('24');
  await expect(summary).toContainText('0');
});

test('worksheet displays the complete descriptive summary and localizes its measures', async ({ page }) => {
  await page.goto('/');
  await setUiLocale(page, 'en');
  await page.evaluate(() => window.__rStatsStudioTest.inspectSelected());
  const summary = page.locator('dialog.variable-inspector');
  const grid = summary.locator('.worksheet-stat-grid');
  await expect(summary).toContainText('Distribution and summary');
  for (const label of ['Mean', 'SD', 'Median', 'Minimum', 'Q1', 'Q3', 'IQR', 'MAD', 'Skewness', 'Excess kurtosis', 'Outliers', 'Missing values']) {
    await expect(grid).toContainText(label);
  }
  await expect(grid).toContainText('24');
  await expect(grid).toContainText('0');
  const normality = summary.locator('.worksheet-normality');
  await expect(normality).toContainText('Shapiro–Wilk normality test');
  await expect(normality).toContainText('W =');
  await expect(normality).toContainText('p =');
  await expect(normality).toContainText('does not establish normality');
  await expect(normality).toContainText('Lilliefors');
  await expect(normality).toContainText('Cramér–von Mises');
  await expect(normality).toContainText('Shapiro–Francia');
  await page.keyboard.press('Escape');
  await setUiLocale(page, 'ja');
  await page.evaluate(() => window.__rStatsStudioTest.inspectSelected());
  await expect(summary).toContainText('分布と要約');
  await expect(normality).toContainText('Shapiro–Wilk正規性検定');
  await expect(normality).toContainText('正規性の証明ではなく');
  await expect(normality).toContainText('Lilliefors検定');
  await expect(normality).toContainText('Cramér–von Mises検定');
  await expect(normality).toContainText('Shapiro–Francia検定');
  for (const label of ['平均', '標準偏差', '第1四分位数', '第3四分位数', '四分位範囲', '中央絶対偏差', '歪度', '超過尖度', '外れ値数']) {
    await expect(grid).toContainText(label);
  }
  await page.keyboard.press('Escape');
  await searchAnalyses(page, 'summary');
  await selectAnalysis(page, 'descriptives');
  await page.getByRole('button', { name: /解析を実行|Run analysis/ }).click();
  const analysisNormality = page.locator('.results-card .worksheet-normality');
  await expect(analysisNormality).toContainText('Shapiro–Wilk正規性検定');
  await expect(analysisNormality).toContainText('p値');
  // Distribution fitting is intentionally not offered until rStats.js exposes an estimation API.
  await expect(page.locator('.distribution-fit-table')).toHaveCount(0);
  const missingness = page.locator('.missingness-panel');
  const grubbs = page.locator('.outlier-test-panel');
  await expect(grubbs).toBeVisible();
  await expect(grubbs).toContainText('Grubbsの単一外れ値検定');
  await expect(grubbs).toContainText('G =');
  await expect(grubbs).toContainText('正規性を仮定');
  await expect(missingness).toContainText('観測値の内訳');
  await expect(missingness).toContainText('有効な観測値: 24');
  await expect(missingness).toContainText('欠損値: 0');
  await expect(missingness).toContainText('不正値: 0');

});

test('Observable Plot builds a histogram and scatter plot from worksheet data', async ({ page }) => {
  await page.goto('/');
  await showView(page, 'chart');
  const chart = page.locator('.chart-builder');
  // The heading names the chart type.
  await expect(chart.locator('#chart-builder-title')).toHaveText('Histogram');
  const plot = chart.locator('.chart-plot > svg, .chart-plot > figure > svg');
  const typeSelect = chartTypeChooser(page);
  await expect(plot).toBeVisible({ timeout: 15000 });
  await expect(plot).toHaveAttribute('aria-label', /Histogram/);
  for (const [type, label] of [['scatter', /Scatter plot/], ['bar', /Bar chart/], ['box', /Box plot/], ['line', /Line chart/]]) {
    await typeSelect.selectOption(type);
    await expect(plot).toHaveAttribute('aria-label', label);
  }
  const menuButton = chart.getByRole('button', { name: /Chart options/ });
  await expect(menuButton).toBeEnabled();
  await menuButton.click();
  const menu = page.getByRole('menu', { name: 'Chart options' });
  const [svgDownload] = await Promise.all([
    page.waitForEvent('download'),
    menu.getByRole('menuitem', { name: 'Save as SVG' }).click(),
  ]);
  expect(svgDownload.suggestedFilename()).toBe('rstats-studio-chart.svg');
  const svgText = await readFile(await svgDownload.path(), 'utf8');
  expect(svgText.trimStart().startsWith('<svg')).toBe(true);
  expect(svgText).toContain('xmlns="http://www.w3.org/2000/svg"');
  expect(svgText).toMatch(/aria-label="[^"]*Line chart/);
  expect(svgText).toMatch(/width="[1-9][0-9]*"/);
  expect(svgText).toMatch(/height="[1-9][0-9]*"/);
  expect(svgText).toContain('<text');
  await menuButton.click();
  const [pngDownload] = await Promise.all([
    page.waitForEvent('download'),
    menu.getByRole('menuitem', { name: 'Save as PNG' }).click(),
  ]);
  expect(pngDownload.suggestedFilename()).toBe('rstats-studio-chart.png');
  const pngBytes = await readFile(await pngDownload.path());
  expect(pngBytes.subarray(0, 8)).toEqual(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
});


test('analysis results preserve native localized rStats.js formatter output', async ({ page }) => {
  await page.goto('/');
  const sidebar = page.locator('.sidebar');
  await selectAnalysis(page, 'groups');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  const results = page.locator('.results-card .rstats-formatted-output').first();
  // Folded below the tables of the t-test.
  await expect(page.locator('.result-figure-table')).toHaveCount(3, { timeout: 15000 });
  await expect(results).toBeHidden();
  await page.locator('.rstats-output > summary').click();
  await expect(results).toBeVisible();
  await expect(results).toContainText(/Welch|t-test/i);
  await expect(results).toContainText(/p-value/i);
  const provenance = page.locator('.analysis-provenance-panel:not(.analysis-report-input-panel)');
  // Per-result details are folded; the versions are in Settings > About.
  await provenance.locator('summary').click();
  await expect(provenance).not.toContainText('rStats.js 1.52.3');
  await expect(provenance).toContainText('Locale: en');
  await expect(provenance).toContainText('Dataset revision');
  await expect(provenance).toContainText('Run timestamp');
  const reportInput = page.locator('.analysis-report-input-panel');
  await expect(reportInput).toContainText('Clinical study sample');
  await expect(reportInput).toContainText('24');
  await expect(reportInput).toContainText('Treatment group');
  await expect(reportInput).toContainText('Outcome score');
  await page.evaluate(() => {
    window.__printRequested = false;
    window.print = () => { window.__printRequested = true; };
  });
  await page.locator('.result-export-button').click();
  await page.getByRole('menuitem', { name: 'Print / Save PDF' }).click();
  expect(await page.evaluate(() => window.__printRequested)).toBe(true);
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.sidebar')).toHaveCSS('visibility', 'hidden');
  await expect(page.locator('.results-card')).toHaveCSS('visibility', 'visible');
  // At the top of the first page: what is not printed takes no room.
  expect(await page.locator('.results-card').evaluate((card) => card.getBoundingClientRect().top + window.scrollY)).toBeLessThan(80);
  await page.locator('.results-card').evaluate((card) => {
    const fixture = document.createElement('pre');
    fixture.className = 'rstats-formatted-output print-pagination-fixture';
    fixture.textContent = Array.from({ length: 180 }, (_, index) =>
      'Pagination fixture line ' + (index + 1) + ': reproducible statistical report content.',
    ).join('\n');
    card.append(fixture);
  });
  const pdf = await page.pdf({ format: 'A4', printBackground: true });
  expect(pdf.subarray(0, 5).toString('ascii')).toBe('%PDF-');
  const pdfPageCount = (pdf.toString('latin1').match(new RegExp('/Type /Page(?!s)', 'g')) || []).length;
  expect(pdfPageCount).toBeGreaterThan(1);
  await page.locator('.print-pagination-fixture').evaluate((element) => element.remove());
  await page.emulateMedia({ media: 'screen' });
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.locator('.result-export-button').click().then(() => page.locator('[data-export="save-result"]').click()),
  ]);
  const bundlePath = await download.path();
  const bundle = JSON.parse(await readFile(bundlePath, 'utf8'));
  expect(bundle.exportSchemaVersion).toBe(1);
  expect(bundle.reproducibility.available).toBe(true);
  expect(bundle.software.engine.version).toBe('1.52.3');
  expect(bundle.inputSnapshot.dataset.rows).toHaveLength(24);
  expect(bundle.inputSnapshot.dataset.variables.map((variable) => variable.id).sort()).toEqual(['group', 'score']);
  expect(Object.keys(bundle.inputSnapshot.dataset.rows[0]).sort()).toEqual(['Group', 'Score', '__rowId'].sort());
  await setUiLocale(page, 'ja');
  await expect(provenance).toContainText('解析の出典情報');
  await expect(provenance).toContainText('データセットの版');
  await expect(provenance).toContainText('実行日時');
  await expect(results).toContainText(/検定/);
  await selectAnalysis(page, 'one-sample');
  await page.locator('#ttest-mu').fill('20');
  await page.locator('.run-button').click();
  await expect(page.locator('[data-table="summary"] tbody [data-column="n"]')).toHaveText(['24']);
  await selectAnalysis(page, 'repeated');
  await chooseColumns(page, 'repeated-variables', ['score', 'age']);
  await page.locator('.run-button').click();
  await expect(page.locator('[data-table="summary"] tbody [data-column="n"]')).toHaveText(['24', '24']);
});


test('one-way ANOVA defaults to Welch and exposes Games–Howell and Tukey options', async ({ page }) => {
  await page.goto('/');
  await setUiLocale(page, 'en');
  const rows = Array.from({ length: 24 }, (_, i) => [10 + (i % 3) * 4 + ((i * 7) % 5), 'ABC'[i % 3]].join(','));
  await page.locator('.data-menu-file[data-kind="data"]').setInputFiles({ name: 'three-groups.csv', mimeType: 'text/csv', buffer: Buffer.from(['score,group', ...rows].join(String.fromCharCode(10))) });
  await page.getByRole('dialog').getByRole('button', { name: 'Import data' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await selectAnalysis(page, 'groups');

  await page.locator('.more-options > summary').first().click();
  const variance = page.locator('#anova-variance');
  const postHoc = page.locator('#anova-posthoc');
  await expect(variance).toHaveValue('false');
  await expect(postHoc).toHaveValue('games-howell');
  await expect(page.locator('.options-card')).toContainText('Welch ANOVA does not assume equal variances');

  await page.locator('.run-button').click();
  await expect(page.locator('.result-figure-table')).toHaveCount(4, { timeout: 15000 });
  await expect(page.locator('[data-table="pairs"]')).toContainText('Games–Howell');
  await expect(page.locator('[data-table="test"]')).toContainText('Welch ANOVA');
  await expect(page.locator('[data-table="summary"]').locator('tbody tr')).toHaveCount(3);
  await expect(page.locator('[data-table="pairs"]').locator('tbody tr')).toHaveCount(3);

  await variance.selectOption('true');
  await postHoc.selectOption('tukey');
  await expect(postHoc).toHaveValue('tukey');
  await page.locator('.run-button').click();
  await expect(page.locator('[data-table="pairs"]')).toContainText('Tukey');
  await expect(page.locator('[data-table="pairs"]').locator('tbody tr')).toHaveCount(3);
  await variance.selectOption('false');
  await expect(postHoc).toHaveValue('games-howell');

  await setUiLocale(page, 'ja');
  await expect(page.locator('label[for="anova-variance"]')).toContainText('分散モデル');
  await expect(page.locator('label[for="anova-posthoc"]')).toContainText('多重比較');
  await page.locator('.run-button').click();
  await expect(page.locator('[data-table="pairs"]')).toContainText('Games–Howell法');
  await expect(page.locator('[data-table="summary"]')).toContainText('要約');
  await expect(page.locator('[data-table="pairs"]')).toContainText('群どうしの比較');
});

test('correlation exposes Pearson, Spearman, Kendall, and complete-pair accounting', async ({ page }) => {
  await page.goto('/');
  await setUiLocale(page, 'en');
  await searchAnalyses(page, 'correlation');
  await selectAnalysis(page, 'correlation');

  const method = page.locator('#correlation-method');
  await expect(method).toHaveValue('pearson');
  await expect(page.locator('#correlation-confidence')).toBeVisible();
  await page.locator('.run-button').click();
  await expect(page.locator('.rstats-formatted-output')).toBeAttached({ timeout: 15000 });
  await expect(page.locator('.ttest-info-panel')).toContainText('Complete pairs');
  const correlationResults = page.locator('[data-table="test"]');
  await expect(correlationResults).toContainText('95% CI');
  await expect(correlationResults.locator('tbody tr')).toHaveCount(1);

  await method.selectOption('spearman');
  await page.locator('.more-options > summary').click();
  await expect(page.locator('#correlation-exact')).toBeVisible();
  await expect(page.locator('#correlation-confidence')).toHaveCount(0);
  await page.locator('#correlation-exact').selectOption('exact');
  await page.locator('.run-button').click();
  await expect(page.locator('.rstats-formatted-output')).toContainText('Spearman');
  await expect(page.locator('.ttest-info-panel')).toContainText('Spearman');
  await expect(correlationResults.locator('tbody tr')).toHaveCount(1);
  await expect(correlationResults).not.toContainText('95% CI');

  await method.selectOption('kendall');
  await page.locator('#correlation-exact').selectOption('approximate');
  await page.locator('#correlation-continuity').check();
  await page.locator('.run-button').click();
  await expect(page.locator('.rstats-formatted-output')).toContainText('Kendall');
  await expect(page.locator('.ttest-info-panel')).toContainText('Kendall');
  await expect(correlationResults.locator('tbody tr')).toHaveCount(1);

  await setUiLocale(page, 'ja');
  await expect(page.locator('label[for="correlation-method"]')).toContainText('相関係数');
  await expect(page.locator('label[for="correlation-exact"]')).toContainText('p値');
  await expect(correlationResults).toContainText('Kendall の順位相関');
});

test('nonparametric analysis exposes Wilcoxon inference controls and pair accounting', async ({ page }) => {
  await page.goto('/');
  await setUiLocale(page, 'en');
  await searchAnalyses(page, 'nonparametric');
  await selectAnalysis(page, 'groups');
  await page.locator('#compare-by').selectOption('rank');

  await expect(page.locator('#nonparametric-two-group-test')).toHaveValue('brunner-munzel');
  await page.locator('.run-button').click();
  const results = page.locator('[data-table="test"]');
  await expect(results).toContainText('Brunner–Munzel', { timeout: 15000 });
  await expect(results).toContainText('Relative effect');
  await page.locator('#nonparametric-two-group-test').selectOption('wilcoxon');
  await page.locator('.more-options > summary').click();
  await expect(page.locator('#nonparametric-exact')).toHaveValue('auto');
  await page.locator('.run-button').click();
  await expect(results).toContainText('Wilcoxon', { timeout: 15000 });
  await expect(results.locator('tbody [data-column="p"]')).not.toHaveText('—');
  await expect(page.locator('[data-table="summary"]')).toContainText('Median');
  await expect(page.locator('.nonparametric-results-panel')).toHaveCount(0);

  await page.locator('#nonparametric-alternative').selectOption('greater');
  await page.locator('#nonparametric-exact').selectOption('exact');
  await page.locator('#nonparametric-conf-int').check();
  await expect(page.locator('#nonparametric-confidence')).toBeVisible();
  await page.locator('.run-button').click();
  await expect(page.locator('.rstats-formatted-output')).toContainText('Wilcoxon');
  await expect(results).toContainText('Hodges–Lehmann estimate');
  await expect(results).toContainText('% CI');
  await expect(results).toContainText('exact p');

  await setUiLocale(page, 'ja');
  // The exact p-value uses no correction, so the setting is not offered with it.
  await expect(page.locator('#nonparametric-correct')).toHaveCount(0);
  await page.locator('#nonparametric-exact').selectOption('auto');
  await expect(page.locator('label[for="nonparametric-correct"]')).toContainText('連続性補正');
  await expect(page.locator('#nonparametric-exact option[value="exact"]')).toContainText('正確法');
});

test('Kruskal-Wallis exposes Dunn, Conover, and Nemenyi post-hoc procedures', async ({ page }) => {
  await page.goto('/');
  const csv = [
    'score,group',
    '1,A', '2,A', '3,A',
    '4,B', '5,B', '6,B',
    '7,C', '8,C', '9,C',
  ].join('\n');
  await page.locator('.data-menu-file[data-kind="data"]').setInputFiles({
    name: 'three-group-rank-fixture.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from(csv),
  });
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Import data' }).click();
  await expect(dialog).toBeHidden();

  await searchAnalyses(page, 'nonparametric');
  await selectAnalysis(page, 'groups');
  await page.locator('#compare-by').selectOption('rank');
  await expect(page.locator('#nonparametric-posthoc')).toHaveValue('dunn');
  await page.locator('.run-button').click();
  const results = page.locator('[data-table="test"]');
  await expect(results).toContainText('Kruskal–Wallis');
  await expect(results.locator('tbody [data-column="statistic"]')).toHaveText('7.20');
  await expect(results.locator('tbody [data-column="df"]')).toHaveText('2');
  const pairs = page.locator('[data-table="pairs"] tbody tr');
  await expect(pairs).toHaveCount(3);

  await page.locator('.more-options > summary').click();
  await page.locator('#nonparametric-posthoc').selectOption('conover');
  await page.locator('#nonparametric-adjust').selectOption('single-step');
  await page.locator('.run-button').click();
  await expect(pairs).toHaveCount(3);

  await page.locator('#nonparametric-posthoc').selectOption('dunn');
  await expect(page.locator('#nonparametric-adjust')).toHaveValue('auto');
  await page.locator('.run-button').click();
  await expect(pairs).toHaveCount(3);

  await page.locator('#nonparametric-posthoc').selectOption('nemenyi');
  await page.locator('#nonparametric-nemenyi-dist').selectOption('Chisquare');
  await page.locator('.run-button').click();
  await expect(pairs).toHaveCount(3);

  await page.locator('#groups-goal input[value="overall"]').check();
  await page.locator('.run-button').click();
  await expect(pairs).toHaveCount(0);

  await setUiLocale(page, 'ja');
  await page.locator('#groups-goal input[value="pairs"]').check();
  await expect(page.locator('label[for="nonparametric-posthoc"]')).toContainText('事後比較');
});

test('linear regression renders rStats.js diagnostic plot-data panels', async ({ page }) => {
  await page.goto('/');
  await searchAnalyses(page, 'linear model');
  await selectAnalysis(page, 'regression');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  const diagnostics = page.locator('.analysis-diagnostics');
  await expect(diagnostics).toBeVisible({ timeout: 15000 });
  await expect(diagnostics.locator('.diagnostic-panel')).toHaveCount(4);
  await expect(diagnostics.locator('[data-panel="residualsFitted"] svg')).toBeVisible();
  await expect(diagnostics.locator('[data-panel="qq"] svg')).toBeVisible();
  await expect(diagnostics.locator('[data-panel="scaleLocation"] svg')).toBeVisible();
  await expect(diagnostics.locator('[data-panel="leverage"] svg')).toBeVisible();
  const calibration = page.locator('.linear-regression-calibration .glm-plot-host');
  await expect.poll(async () => (await calibration.getAttribute('data-rendered')) || (await calibration.getAttribute('data-render-error'))).toBe('true');
  await expect(calibration.locator('svg')).toHaveAttribute('role','img');
  await setUiLocale(page, 'ja');
  await expect(diagnostics).toContainText('回帰モデルの診断');
});



test('distribution chart workflows use rStats.js plot data for density, ECDF, and Q-Q', async ({ page }) => {
  await page.goto('/');
  await showView(page, 'chart');
  const chart = page.locator('.chart-builder');
  const plot = chart.locator('.chart-plot > svg, .chart-plot > figure > svg');
  const typeSelect = chartTypeChooser(page);
  await expect(plot).toBeVisible({ timeout: 15000 });
  await typeSelect.selectOption('density');
  await expect(plot).toHaveAttribute('aria-label', /Density/);
  await expect(plot.locator('[stroke-dasharray="5,4"]')).toHaveCount(1);
  const normalReference = chart.getByRole('checkbox', { name: 'Normal reference curve' });
  await expect(normalReference).toBeChecked();
  await expect(chart.locator('.chart-summary')).toContainText('Dashed curve: normal reference');
  await normalReference.uncheck();
  await expect(plot.locator('[stroke-dasharray="5,4"]')).toHaveCount(0);
  for (const [type, label] of [['ecdf', /Empirical CDF/], ['qq', /Normal Q–Q/]]) {
    await typeSelect.selectOption(type);
    await expect(plot).toHaveAttribute('aria-label', label);
    await expect(plot.locator('path, circle')).not.toHaveCount(0);
  }
  await setUiLocale(page, 'ja');
  await typeSelect.selectOption('density');
  await expect(page.locator('.chart-type-picker-button')).toContainText('密度曲線');
  await expect(chart.getByRole('checkbox', { name: '正規分布の参照曲線' })).toBeVisible();
  await page.locator('.chart-type-picker-button').click();
  await expect(page.locator('.chart-type-picker-panel [data-section="ecdf"]').first()).toContainText('経験累積分布関数');
  await page.keyboard.press('Escape');
});


test('scatter and line charts can be grouped by a categorical variable', async ({ page }) => {
  await page.goto('/');
  await showView(page, 'chart');
  const chart = page.locator('.chart-builder');
  const typeSelect = chartTypeChooser(page);
  const groupSelect = chart.locator('#chart-group');
  const plot = chart.locator('.chart-plot > svg, .chart-plot > figure > svg');
  await typeSelect.selectOption('scatter');
  await expect(groupSelect).toBeVisible();
  await chooseVariable(page, 'chart-group', 'group');
  await expect(plot).toBeVisible();
  await typeSelect.selectOption('line');
  await expect(groupSelect).toBeVisible();
  await chooseVariable(page, 'chart-group', 'group');
  await expect(plot).toBeVisible();
  await typeSelect.selectOption('box');
  await expect(groupSelect).toBeVisible();
  await chooseVariable(page, 'chart-group', 'group');
  await expect(plot).toBeVisible();
});


test('chart grouping can be disabled and numeric axes expose scale controls', async ({ page }) => {
  await page.goto('/');
  await showView(page, 'chart');
  const chart = page.locator('.chart-builder');
  const controls = chart.locator('.chart-controls');
  const typeSelect = chartTypeChooser(page);
  const groupSelect = controls.locator('#chart-group');
  await typeSelect.selectOption('scatter');
  await chooseVariable(page, 'chart-group', 'group');
  await expectVariable(page, 'chart-group', 'group');
  await chooseVariable(page, 'chart-group', '');
  await expectVariable(page, 'chart-group', '');
  const xScale = chart.locator('.chart-options').getByLabel('X scale');
  const yScale = chart.locator('.chart-options').getByLabel('Y scale');
  await xScale.selectOption('log');
  await yScale.selectOption('sqrt');
  await expect(chart.locator('.chart-plot > svg, .chart-plot > figure > svg')).toBeVisible();
  await setUiLocale(page, 'ja');
  await expect(chart.locator('.chart-options').getByLabel('X軸スケール')).toBeVisible();
  const xScaleJa = chart.locator('.chart-options').getByLabel('X軸スケール');
  await expect(xScaleJa.locator('option[value="symlog"]')).toHaveText('対称対数');
});


test('brush: points chosen by dragging over a scatter plot mark their rows in the worksheet; a click clears it', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto('/');
  await showView(page, 'chart');
  const chart = page.locator('.chart-builder');
  await chartTypeChooser(page).selectOption('scatter');
  const plot = chart.locator('.chart-plot > svg, .chart-plot > figure > svg');
  await expect(plot.locator('circle').first()).toBeVisible();
  const box = await plot.boundingBox();
  // The whole plotting area: every point.
  await page.mouse.move(box.x + 60, box.y + 10);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width - 5, box.y + box.height - 50, { steps: 6 });
  await page.mouse.up();
  const status = chart.locator('.chart-brush-status');
  await expect(status).toContainText('24 points chosen');
  await expect(page.locator('.worksheet-host tr.worksheet-row-marked')).toHaveCount(24);
  // The left half: fewer points.
  await page.mouse.move(box.x + 60, box.y + 10);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height - 50, { steps: 6 });
  await page.mouse.up();
  const count = Number((await status.textContent()).match(/[0-9]+/)[0]);
  expect(count).toBeGreaterThan(0);
  expect(count).toBeLessThan(24);
  await expect(page.locator('.worksheet-host tr.worksheet-row-marked')).toHaveCount(count);
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(status).toHaveCount(0);
  await expect(page.locator('.worksheet-host tr.worksheet-row-marked')).toHaveCount(0);
  // A drag the browser takes over (to scroll by touch) leaves no rectangle and chooses nothing.
  await page.mouse.move(box.x + 60, box.y + 10);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 4 });
  await expect(plot.locator('.plot-chart-brush')).toHaveCount(1);
  await plot.dispatchEvent('pointercancel');
  await expect(plot.locator('.plot-chart-brush')).toHaveCount(0);
  await page.mouse.up();
  await expect(status).toHaveCount(0);
});

test('right-click on a chart: a histogram cell marks as many rows as its count, a bar sets the row filter, a point shows its row', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto('/');
  await showView(page, 'chart');
  const chart = page.locator('.chart-builder');
  const plot = chart.locator('.chart-plot > svg, .chart-plot > figure > svg');
  const menu = page.getByRole('menu', { name: 'Chart element' });
  const marked = page.locator('.worksheet-host tr.worksheet-row-marked');
  const rightClick = async (element) => {
    const box = await element.boundingBox();
    // Near the top: Plot points at the bar whose top (or the point whose centre) is nearest the pointer.
    const [x, y] = [box.x + box.width / 2, box.y + Math.min(4, box.height / 2)];
    await page.mouse.move(x - 2, y);
    await page.mouse.move(x, y);
    await page.mouse.click(x, y, { button: 'right' });
  };
  // Histogram: the first cell's rows are as many as its count (the chart's data table).
  await chartTypeChooser(page).selectOption('histogram');
  await expect(plot.locator('g[aria-label="rect"] rect').first()).toBeVisible();
  await chart.locator('.plot-chart-menu-button').click();
  await page.getByRole('menuitem', { name: 'Show data as a table' }).click();
  const count = Number(await chart.locator('.plot-chart-table tbody tr').first().locator('td').last().textContent());
  await rightClick(plot.locator('g[aria-label="rect"] rect').first());
  await expect(menu).toBeVisible();
  await expect(menu.getByRole('menuitem').first()).toBeFocused();
  await menu.getByRole('menuitem', { name: `Mark its ${count} rows in the worksheet` }).click();
  await expect(chart.locator('.chart-brush-status')).toContainText(`${count} rows marked in the worksheet.`);
  await expect(marked).toHaveCount(count);
  // Bar: "use only these rows" puts the bar's condition in the row filter; Escape closes the menu.
  await chartTypeChooser(page).selectOption('bar');
  await expect(plot.locator('g[aria-label="bar"] rect').first()).toBeVisible();
  await expect(marked).toHaveCount(0);
  await rightClick(plot.locator('g[aria-label="bar"] rect').first());
  await page.keyboard.press('Escape');
  await expect(menu).toHaveCount(0);
  await rightClick(plot.locator('g[aria-label="bar"] rect').first());
  const markItem = menu.getByRole('menuitem', { name: /^Mark its [0-9]+ rows/ });
  const n = Number((await markItem.textContent()).match(/[0-9]+/)[0]);
  await expect(menu.getByRole('menuitem', { name: 'Leave these rows out (row filter)' })).toBeVisible();
  await menu.getByRole('menuitem', { name: 'Use only these rows (row filter)' }).click();
  await expect(page.locator('.row-filter-active').first()).toContainText(`Filtered: ${n} of 24 rows`);
  await expect(page.locator('#analysis-row-filter-input')).toHaveValue(/ == /);
  // Scatter plot: the nearest point's row is shown and marked.
  await chartTypeChooser(page).selectOption('scatter');
  await expect(plot.locator('circle').first()).toBeVisible();
  await rightClick(plot.locator('circle').nth(3));
  await menu.getByRole('menuitem', { name: 'Show this row in the worksheet' }).click();
  await expect(marked).toHaveCount(1);
  await expect(chart.locator('.chart-brush-status')).toContainText('1 row marked in the worksheet.');
});

test('horizontal bar chart: bars run across, the horizontal range applies to the values, right-click still filters', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto('/');
  await showView(page, 'chart');
  const chart = page.locator('.chart-builder');
  const panel = chart.locator('.chart-options');
  const plot = chart.locator('.chart-plot > svg, .chart-plot > figure > svg');
  await chartTypeChooser(page).selectOption('bar');
  await expect(panel.getByLabel('Y axis from')).toBeVisible();
  await panel.getByLabel('Orientation').selectOption('horizontal');
  await expect(panel.getByLabel('Y axis from')).toHaveCount(0);
  await panel.getByLabel('X axis to').fill('20');
  await panel.getByLabel('X axis to').press('Enter');
  await panel.getByLabel('X axis from').fill('0');
  await panel.getByLabel('X axis from').press('Enter');
  const bars = plot.locator('g[aria-label="bar"] rect');
  await expect(bars).toHaveCount(2);
  await expect(plot.locator('[aria-label="x-axis tick label"] text').last()).toHaveText('20');
  // Typing in the settings scrolled the page: bring the chart back before measuring and pointing.
  await bars.first().scrollIntoViewIfNeeded();
  const box = await bars.first().boundingBox();
  expect(box.width).toBeGreaterThan(box.height);
  await expect(plot.locator('[aria-label="y-axis tick label"] text')).toHaveText(['Control', 'Treatment']);
  const menu = page.getByRole('menu', { name: 'Chart element' });
  const [x, y] = [box.x + box.width - 4, box.y + box.height / 2];
  await page.mouse.move(x - 2, y);
  await page.mouse.move(x, y);
  await expect(plot.locator('g[aria-label="tip"] text').first()).toContainText('Control');
  await page.mouse.click(x, y, { button: 'right' });
  await menu.getByRole('menuitem', { name: 'Use only these rows (row filter)' }).click();
  await expect(page.locator('.row-filter-active').first()).toContainText('Filtered: 12 of 24 rows');
});

test('legend position: below the chart, on its right, and where it was in the saved SVG', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto('/');
  await showView(page, 'chart');
  const chart = page.locator('.chart-builder');
  const panel = chart.locator('.chart-options');
  await chartTypeChooser(page).selectOption('scatter');
  await chooseVariable(page, 'chart-group', { label: 'Treatment group' });
  const figure = chart.locator('.chart-plot > figure');
  const plot = figure.locator(':scope > svg[role="img"]');
  const swatches = figure.locator(':scope > [class*="-swatches"]');
  await expect(swatches).toBeVisible();
  // Above by default.
  expect((await swatches.boundingBox()).y).toBeLessThan((await plot.boundingBox()).y);
  await panel.getByLabel('Legend position').selectOption('bottom');
  await expect(figure).toHaveAttribute('data-legend-position', 'bottom');
  expect((await swatches.boundingBox()).y).toBeGreaterThan((await plot.boundingBox()).y + 100);
  await panel.getByLabel('Legend position').selectOption('right');
  await expect(figure).toHaveAttribute('data-legend-position', 'right');
  const [plotBox, legendBox] = [await plot.boundingBox(), await swatches.boundingBox()];
  expect(legendBox.x).toBeGreaterThan(plotBox.x + plotBox.width - 2);
  expect(legendBox.x + legendBox.width).toBeLessThanOrEqual((await chart.locator('.chart-plot').boundingBox()).x + (await chart.locator('.chart-plot').boundingBox()).width + 1);
  // The saved SVG draws the legend on the right of the chart: wider than the chart.
  await chart.locator('.plot-chart-menu-button').click();
  const download = page.waitForEvent('download');
  await page.getByRole('menu', { name: 'Chart options' }).getByRole('menuitem', { name: 'Save as SVG' }).click();
  const svg = await (await (await download).createReadStream()).toArray().then((chunks) => Buffer.concat(chunks).toString('utf8'));
  const [width, legendX] = [Number(svg.match(/<svg[^>]* width="([0-9.]+)"/)[1]), Number(svg.match(/<rect x="([0-9.]+)" y="[0-9.-]+" width="12" height="12"/)[1])];
  expect(svg).toContain('>Control<');
  expect(legendX).toBeGreaterThan(width - 200);
});

test('point shape: triangles instead of circles, then a shape for each group with its legend', async ({ page }) => {
  await page.goto('/');
  await showView(page, 'chart');
  const chart = page.locator('.chart-builder');
  const panel = chart.locator('.chart-options');
  await chartTypeChooser(page).selectOption('scatter');
  const dots = chart.locator('.chart-plot g[aria-label="dot"]');
  await expect(dots.locator('circle')).toHaveCount(24);
  await panel.getByLabel('Point shape').selectOption('triangle');
  await expect(dots.locator('circle')).toHaveCount(0);
  await expect(dots.locator('path')).toHaveCount(24);
  await expect(panel.getByLabel('A shape for each group')).toHaveCount(0);
  await chooseVariable(page, 'chart-group', { label: 'Treatment group' });
  await panel.getByLabel('A shape for each group').check();
  const paths = await dots.locator('path').evaluateAll((elements) => [...new Set(elements.map((element) => element.getAttribute('d')))].length);
  expect(paths).toBe(2);
  await expect(chart.locator('.chart-plot [class*="-swatches"]')).toContainText('Control');
  await expect(chart.locator('.chart-plot [class*="-swatches"] svg path').first()).toBeVisible();
});

test('the chart stays in view while the settings scroll (wide and narrow screens); narrow screens start with the sections closed', async ({ page }) => {
  const inView = async (locator) => {
    const box = await locator.boundingBox();
    const height = page.viewportSize().height;
    return box.y >= 0 && box.y + box.height <= height;
  };
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto('/');
  await showView(page, 'chart');
  const chart = page.locator('.chart-builder');
  const plot = chart.locator('.chart-plot');
  await expect(plot.locator('svg').first()).toBeVisible();
  await chart.locator('.chart-options').getByLabel('Text size').scrollIntoViewIfNeeded();
  await expect(chart.locator('.chart-builder-figure')).toHaveClass(/chart-builder-figure--sticky/);
  expect(await inView(plot)).toBe(true);
  expect(await inView(chart.locator('.chart-options').getByLabel('Text size'))).toBe(true);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await showView(page, 'chart');
  await expect(chart.locator('.chart-options-section[open]')).toHaveCount(0);
  for (const summary of await chart.locator('.chart-options-section > summary').all()) await summary.click();
  await chart.locator('.chart-options').getByLabel('Text size').scrollIntoViewIfNeeded();
  expect(await inView(plot)).toBe(true);
  expect(await inView(chart.locator('.chart-options').getByLabel('Text size'))).toBe(true);
});

test('group comparison in density, ECDF and Q–Q charts; groups in the column\'s order in the legend', async ({ page }) => {
  await page.goto('/');
  await showView(page, 'chart');
  const chart = page.locator('.chart-builder');
  const group = chart.locator('#chart-group');
  const legend = chart.locator('.chart-plot [class*="-swatches"]');
  const severity = 'Synthetic ordinal response category';
  await chartTypeChooser(page).selectOption('density');
  await chooseVariable(page, 'chart-group', { label: severity });
  // One curve per group (Low, Medium, High), in the column's order, and a normal reference per group.
  await expect(chart.locator('.chart-plot g[aria-label="line"]').first().locator('path')).toHaveCount(3);
  await expect(chart.locator('.chart-plot g[aria-label="line"]').nth(1).locator('path')).toHaveCount(3);
  await expect(legend).toHaveText(/Low\s*Medium\s*High/);
  await chartTypeChooser(page).selectOption('ecdf');
  await expect(chart.locator('.chart-plot g[aria-label="line"] path')).toHaveCount(3);
  await chartTypeChooser(page).selectOption('qq');
  await expect(chart.locator('.chart-plot g[aria-label="dot"] circle')).toHaveCount(24);
  await expect(chart.locator('.chart-plot g[aria-label="line"] path')).toHaveCount(3);
  // The data table has the group column.
  await chart.locator('.plot-chart-menu-button').click();
  await page.getByRole('menuitem', { name: 'Show data as a table' }).click();
  await expect(chart.locator('.plot-chart-table thead th').first()).toHaveText(severity);
  // Scatter plot: the legend follows the column's order too (it was the names' order: High, Low, Medium).
  await chartTypeChooser(page).selectOption('scatter');
  await expect(legend).toHaveText(/Low\s*Medium\s*High/);
});

test('box plot with an X column and group comparison: groups side by side in each category; right-click uses both', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto('/');
  await showView(page, 'chart');
  const chart = page.locator('.chart-builder');
  const controls = chart.locator('.chart-controls');
  const plot = chart.locator('.chart-plot > svg, .chart-plot > figure > svg');
  await chartTypeChooser(page).selectOption('box');
  // No X column by default: the groups (or all observations) on the x axis, as before.
  await expectVariable(page, 'chart-x', '');
  await expect(plot.locator('g[aria-label="rect"] rect')).toHaveCount(1);
  await chooseVariable(page, 'chart-x', { label: 'Synthetic ordinal response category' });
  await expect(plot.locator('g[aria-label="rect"] rect')).toHaveCount(3);
  await chooseVariable(page, 'chart-group', { label: 'Treatment group' });
  await expect(plot.locator('g[aria-label="rect"] rect')).toHaveCount(6);
  await expect(plot.locator('[aria-label="x-axis tick label"] text')).toHaveText(['Low', 'Medium', 'High']);
  await expect(chart.locator('.chart-plot [class*="-swatches"]')).toHaveText(/Control\s*Treatment/);
  // Right-click the first box (Low, Control): the condition names both columns.
  const first = plot.locator('g[aria-label="rect"] rect').first();
  await first.scrollIntoViewIfNeeded();
  const box = await first.boundingBox();
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
  await page.mouse.move(x - 2, y);
  await page.mouse.move(x, y);
  await page.mouse.click(x, y, { button: 'right' });
  const menu = page.getByRole('menu', { name: 'Chart element' });
  const n = Number((await menu.getByRole('menuitem', { name: /^Mark its [0-9]+ rows/ }).textContent()).match(/[0-9]+/)[0]);
  await menu.getByRole('menuitem', { name: 'Use only these rows (row filter)' }).click();
  await expect(page.locator('#analysis-row-filter-input')).toHaveValue('Severity == "Low" & Group == "Control"');
  await expect(page.locator('.row-filter-active').first()).toContainText(`Filtered: ${n} of 24 rows`);
});

test('reference lines: a horizontal and a vertical line with their labels; none on a bar chart\'s categories', async ({ page }) => {
  await page.goto('/');
  await showView(page, 'chart');
  const chart = page.locator('.chart-builder');
  const panel = chart.locator('.chart-options');
  const plot = chart.locator('.chart-plot > svg, .chart-plot > figure > svg');
  await chartTypeChooser(page).selectOption('scatter');
  await expect(panel.getByLabel('Horizontal reference line (Y value)')).toHaveAttribute('placeholder', 'None');
  await expect(panel.getByLabel('Horizontal line label')).toHaveCount(0);
  await panel.getByLabel('Horizontal reference line (Y value)').fill('25');
  await panel.getByLabel('Horizontal reference line (Y value)').press('Enter');
  await panel.getByLabel('Horizontal line label').fill('Target');
  await panel.getByLabel('Horizontal line label').press('Enter');
  await panel.getByLabel('Vertical reference line (X value)').fill('50');
  await panel.getByLabel('Vertical reference line (X value)').press('Enter');
  await panel.getByLabel('Vertical line label').fill('Age 50');
  await panel.getByLabel('Vertical line label').press('Enter');
  await expect(plot.locator('g[aria-label="text"] text')).toHaveText(['Target', 'Age 50']);
  await expect(plot.locator('g[aria-label="rule"][stroke-dasharray="5,4"]')).toHaveCount(2);
  // A bar chart: only the horizontal line (the values); there is no vertical-line field over categories.
  await chartTypeChooser(page).selectOption('bar');
  await expect(panel.getByLabel('Vertical reference line (X value)')).toHaveCount(0);
  await panel.getByLabel('Horizontal reference line (Y value)').fill('10');
  await panel.getByLabel('Horizontal reference line (Y value)').press('Enter');
  await expect(plot.locator('g[aria-label="rule"][stroke-dasharray="5,4"]')).toHaveCount(1);
});

test('saved image size: the width, height and PNG resolution from the settings (the chart on screen unchanged)', async ({ page }) => {
  await page.goto('/');
  await showView(page, 'chart');
  const chart = page.locator('.chart-builder');
  const panel = chart.locator('.chart-options');
  await chartTypeChooser(page).selectOption('scatter');
  await expect(panel.getByLabel('Saved image width (px)')).toHaveAttribute('placeholder', 'As shown');
  const shownWidth = await chart.locator('.chart-plot > svg').getAttribute('width');
  for (const [label, value] of [['Saved image width (px)', '800'], ['Saved image height (px)', '500']]) {
    await panel.getByLabel(label).fill(value);
    await panel.getByLabel(label).press('Enter');
  }
  const save = async (item) => {
    await chart.locator('.plot-chart-menu-button').click();
    const download = page.waitForEvent('download');
    await page.getByRole('menu', { name: 'Chart options' }).getByRole('menuitem', { name: item }).click();
    return Buffer.concat(await (await (await download).createReadStream()).toArray());
  };
  const pngSize = (png) => [png.readUInt32BE(16), png.readUInt32BE(20)];
  await panel.getByLabel('PNG resolution').selectOption('1');
  expect(pngSize(await save('Save as PNG'))).toEqual([800, 500]);
  await panel.getByLabel('PNG resolution').selectOption('3');
  expect(pngSize(await save('Save as PNG'))).toEqual([2400, 1500]);
  const svg = (await save('Save as SVG')).toString('utf8');
  expect(svg).toMatch(/<svg[^>]* width="800"/);
  expect(await chart.locator('.chart-plot > svg').getAttribute('width')).toBe(shownWidth);
});

test('panels: one chart per value of a column, sharing the y axis; back to one chart', async ({ page }) => {
  await page.goto('/');
  await showView(page, 'chart');
  const chart = page.locator('.chart-builder');
  const panel = chart.locator('.chart-options');
  await chartTypeChooser(page).selectOption('scatter');
  await chooseVariable(page, 'chart-option-facetBy', 'group');
  const panels = chart.locator('.chart-panel');
  await expect(panels).toHaveCount(2);
  await expect(panels.nth(0).locator('figcaption')).toHaveText('Treatment group: Control');
  await expect(panels.nth(1).locator('figcaption')).toHaveText('Treatment group: Treatment');
  const ticks = (n) => panels.nth(n).locator('[aria-label="y-axis tick label"] text').allTextContents();
  await expect.poll(async () => JSON.stringify(await ticks(0))).toBe(JSON.stringify(await ticks(1)));
  await panel.getByLabel('Panels per row').selectOption('1');
  await expect(chart.locator('.chart-panels')).toHaveAttribute('style', /repeat[(]1,/);
  await chooseVariable(page, 'chart-option-facetBy', { index: 0 });
  await expect(panels).toHaveCount(0);
  await expect(chart.locator('.chart-plot > svg, .chart-plot > figure > svg')).toBeVisible();
});

test('summary plot: means with 95% confidence intervals by category, an interaction plot with a second factor', async ({ page }) => {
  await page.goto('/');
  await showView(page, 'chart');
  const chart = page.locator('.chart-builder');
  const controls = chart.locator('.chart-controls');
  const panel = chart.locator('.chart-options');
  const plot = chart.locator('.chart-plot > svg, .chart-plot > figure > svg');
  await chartTypeChooser(page).selectOption('summary');
  await expect(chart.locator('#chart-builder-title')).toHaveText(/Summary plot/);
  await chooseVariable(page, 'chart-x', 'group');
  await chooseVariable(page, 'chart-y', 'score');
  await expect(plot).toContainText('Mean: Outcome score (95% confidence interval)');
  // The mean in the chart's data table is the mean of the column's values for the category.
  await chart.getByRole('button', { name: /Chart options/ }).click();
  await page.getByRole('menuitem', { name: 'Show data as a table' }).click();
  const expected = await page.evaluate(() => {
    const rows = window.__rStatsStudioTest.project().dataset.rows.filter((row) => row.Group === 'Control');
    return rows.reduce((sum, row) => sum + Number(row.Score), 0) / rows.length;
  });
  const controlRow = chart.locator('.plot-chart-table tbody tr').filter({ hasText: 'Control' });
  await expect(controlRow).toContainText(String(Math.trunc(expected * 1000) / 1000));
  await panel.getByLabel('Draw as').selectOption('line');
  await chooseVariable(page, 'chart-group', 'event');
  await expect(plot.locator('[aria-label="line"] path')).toHaveCount(2);
  await panel.getByLabel('Interval', { exact: true }).selectOption('se');
  await expect(plot).toContainText('(SE)');
});

test('colour palette: choose a set, reorder it by keyboard and by dragging; one colour uses the first', async ({ page }) => {
  await page.goto('/');
  await showView(page, 'chart');
  const chart = page.locator('.chart-builder');
  const panel = chart.locator('.chart-options');
  const plot = chart.locator('.chart-plot > svg, .chart-plot > figure > svg');
  const barColour = () => plot.locator('[aria-label="rect"] rect').first().evaluate((rect) => getComputedStyle(rect).fill);
  await expect(plot).toBeVisible();
  await panel.getByLabel('Colour palette').selectOption('okabeIto');
  await expect.poll(barColour).toBe('rgb(0, 114, 178)');
  const swatch = (n) => panel.locator('#chart-palette-swatch-' + n);
  await swatch(0).focus();
  await page.keyboard.press('Alt+ArrowRight');
  await expect(swatch(1)).toBeFocused();
  await expect.poll(barColour).toBe('rgb(230, 159, 0)');
  await dragHandle(page, swatch(2), swatch(0), { horizontal: true });
  await expect.poll(barColour).toBe('rgb(0, 158, 115)');
  await panel.getByLabel('Colour palette').selectOption('gradient');
  await expect(panel.getByLabel('Base colour')).toBeVisible();
});

test('bar settings: mean of a column with SE bars, groups side by side or stacked to 100 %', async ({ page }) => {
  await page.goto('/');
  await showView(page, 'chart');
  const chart = page.locator('.chart-builder');
  const controls = chart.locator('.chart-controls');
  const panel = chart.locator('.chart-options');
  const plot = chart.locator('.chart-plot > svg, .chart-plot > figure > svg');
  await chartTypeChooser(page).selectOption('bar');
  await expect(plot).toBeVisible();
  await expect(controls.locator('label').filter({ hasText: 'Y variable' })).toHaveCount(0);
  await panel.getByLabel('Bar height').selectOption('mean');
  await expect(controls.locator('label').filter({ hasText: 'Y variable' })).toHaveCount(1);
  await panel.getByLabel('Error bars').selectOption('se');
  await expect(plot.locator('[aria-label="rule"]').first()).toBeVisible();
  await expect(plot).toContainText('Mean');
  await chooseVariable(page, 'chart-group', 'event');
  await panel.getByLabel('Groups', { exact: true }).selectOption('percent');
  await expect(plot).toContainText('(%)');
});

test('scatter settings: a LOWESS curve, one line for all groups, size and colour from columns', async ({ page }) => {
  await page.goto('/');
  await showView(page, 'chart');
  const chart = page.locator('.chart-builder');
  const controls = chart.locator('.chart-controls');
  const panel = chart.locator('.chart-options');
  const plot = chart.locator('.chart-plot > svg, .chart-plot > figure > svg');
  await chartTypeChooser(page).selectOption('scatter');
  await chooseVariable(page, 'chart-group', 'group');
  await expect(plot.locator('[aria-label="line"]')).toHaveCount(0);
  await panel.getByLabel('Smoothing curve (LOWESS)').check();
  await expect(plot.locator('[aria-label="line"] path')).toHaveCount(2);
  await panel.getByLabel('A line for each group').uncheck();
  await expect(plot.locator('[aria-label="line"] path')).toHaveCount(1);
  await chooseVariable(page, 'chart-option-sizeBy', { label: 'Follow-up (months)' });
  await expect.poll(() => plot.locator('circle').evaluateAll((circles) => new Set(circles.map((c) => c.getAttribute('r'))).size)).toBeGreaterThan(1);
  await chooseVariable(page, 'chart-option-colorBy', { label: 'Follow-up (months)' });
  await expect(chart.locator('.chart-plot figure')).toContainText('Follow-up (months)');
});

test('histogram settings: bin width, groups side by side, proportions and a normal curve', async ({ page }) => {
  await page.goto('/');
  await showView(page, 'chart');
  const chart = page.locator('.chart-builder');
  const controls = chart.locator('.chart-controls');
  const panel = chart.locator('.chart-options');
  const plot = chart.locator('.chart-plot > svg, .chart-plot > figure > svg');
  await expect(plot).toBeVisible();
  await panel.getByLabel('Bins', { exact: true }).selectOption('width');
  await panel.getByLabel('Bin width').fill('5');
  await panel.getByLabel('Bin width').blur();
  await expect.poll(() => plot.locator('[aria-label="rect"] rect').count()).toBeGreaterThan(3);
  const single = await plot.locator('[aria-label="rect"] rect').count();
  await chooseVariable(page, 'chart-group', 'group');
  await panel.getByLabel('Groups', { exact: true }).selectOption('dodge');
  await expect.poll(() => plot.locator('[aria-label="rect"] rect').count()).toBeGreaterThan(single);
  await panel.getByLabel('Bar height').selectOption('proportion');
  await expect(plot).toContainText('Proportion');
  await panel.getByLabel('Normal curve').check();
  await expect(plot.locator('[aria-label="line"]')).toHaveCount(1);
});

test('box plot settings: all points spread across their box, mean ± SD and a violin behind', async ({ page }) => {
  await page.goto('/');
  await showView(page, 'chart');
  const chart = page.locator('.chart-builder');
  const controls = chart.locator('.chart-controls');
  await chartTypeChooser(page).selectOption('box');
  await chooseVariable(page, 'chart-group', 'group');
  const plot = chart.locator('.chart-plot > svg, .chart-plot > figure > svg');
  const panel = chart.locator('.chart-options');
  await expect(plot).toBeVisible();
  await expect(panel.getByLabel('Spread the points')).toHaveCount(0);
  await panel.getByLabel('Points', { exact: true }).selectOption('all');
  await expect.poll(() => plot.locator('circle').count()).toBeGreaterThanOrEqual(24);
  await panel.getByLabel('Spread the points').selectOption('beeswarm');
  await panel.getByLabel('Mean', { exact: true }).selectOption('meanSd');
  await expect(plot.locator('[aria-label="area"]')).toHaveCount(0);
  await panel.getByLabel('Violin (density) behind the box').check();
  await expect(plot.locator('[aria-label="area"]')).toHaveCount(1);
});

test('scatter plot adds rStats.js regression fit and confidence band, including grouped fits', async ({ page }) => {
  await page.goto('/');
  await showView(page, 'chart');
  const chart = page.locator('.chart-builder');
  const controls = chart.locator('.chart-controls');
  const typeSelect = chartTypeChooser(page);
  await typeSelect.selectOption('scatter');
  const groupSelect = controls.locator('#chart-group');
  const toggle = chart.locator('.chart-options label').filter({ hasText: 'Show linear fit and confidence band' }).locator('input');
  const plot = chart.locator('.chart-plot > svg, .chart-plot > figure > svg');
  await expect(plot).toBeVisible();
  const before = await plot.locator('path').count();
  await toggle.check();
  await expect.poll(() => plot.locator('path').count()).toBeGreaterThan(before);
  await chooseVariable(page, 'chart-group', 'group');
  await expect(plot).toBeVisible();
  await setUiLocale(page, 'ja');
  await expect(chart.locator('.chart-options label').filter({ hasText: '回帰直線と信頼帯を表示' })).toBeVisible();
});


test('ROC chart uses rStats.js and exposes positive class, direction, and AUC', async ({ page }) => {
  await page.goto('/');
  await showView(page, 'chart');
  const chart = page.locator('.chart-builder');
  const controls = chart.locator('.chart-controls');
  const typeSelect = chartTypeChooser(page);
  await typeSelect.selectOption('roc');
  const outcome = controls.locator('#chart-x');
  const predictor = controls.locator('#chart-y');
  const positive = controls.locator('label').filter({ hasText: 'Case (positive) level' }).locator('select');
  const direction = controls.locator('label').filter({ hasText: 'Direction' }).locator('select');
  await expect(outcome).toBeVisible();
  await expect(predictor).toBeVisible();
  await expect(positive).toHaveValue('Treatment');
  await direction.selectOption('higher');
  await expect(chart.locator('.chart-plot > svg, .chart-plot > figure > svg')).toHaveAttribute('aria-label', /ROC curve/);
  await expect(chart.locator('.chart-summary')).toContainText('AUC:');
  await positive.selectOption('Control');
  await expect(chart.locator('.chart-summary')).toContainText('AUC:');
  await setUiLocale(page, 'ja');
  await expect(controls.locator('label').filter({ hasText: '二値アウトカム' })).toBeVisible();
  await expect(chart.locator('.chart-summary')).toContainText('AUC');
});


test('ACF and PACF charts use rStats.js with explicit lag and missing-data policy', async ({ page }) => {
  await page.goto('/');
  await showView(page, 'chart');
  const chart = page.locator('.chart-builder');
  const controls = chart.locator('.chart-controls');
  const typeSelect = chartTypeChooser(page);
  await typeSelect.selectOption('acf');
  const series = controls.locator('#chart-x');
  const lag = controls.locator('label').filter({ hasText: 'Maximum lag' }).locator('input');
  const missing = controls.locator('label').filter({ hasText: 'Missing values' }).locator('select');
  const acfType = controls.locator('label').filter({ hasText: 'ACF statistic' }).locator('select');
  await lag.fill('5');
  await acfType.selectOption('covariance');
  await missing.selectOption('pass');
  const plot = chart.locator('.chart-plot > svg, .chart-plot > figure > svg');
  await expect(plot).toHaveAttribute('aria-label', /Autocorrelation \(ACF\)/);
  await expect(chart.locator('.chart-summary')).toContainText('Observations used: 24');
  await typeSelect.selectOption('pacf');
  await expect(plot).toHaveAttribute('aria-label', /Partial autocorrelation \(PACF\)/);
  await setUiLocale(page, 'ja');
  await expect(controls.locator('label').filter({ hasText: '最大ラグ' })).toBeVisible();
  await expect(chart.locator('.chart-hint')).toContainText('行順');
});


test('CCF chart compares two numeric series with explicit lag and missing-data settings', async ({ page }) => {
  await page.goto('/');
  await showView(page, 'chart');
  const chart = page.locator('.chart-builder');
  const controls = chart.locator('.chart-controls');
  const typeSelect = chartTypeChooser(page);
  await typeSelect.selectOption('ccf');
  const firstSeries = controls.locator('#chart-x');
  const secondSeries = controls.locator('#chart-y');
  const lag = controls.locator('label').filter({ hasText: 'Maximum lag' }).locator('input');
  const statistic = controls.locator('label').filter({ hasText: 'CCF statistic' }).locator('select');
  const missing = controls.locator('label').filter({ hasText: 'Missing values' }).locator('select');
  await expect(firstSeries).toBeVisible();
  await expect(secondSeries).toBeVisible();
  expect(await firstSeries.getAttribute('data-value')).not.toBe(await secondSeries.getAttribute('data-value'));
  await lag.fill('4');
  await statistic.selectOption('covariance');
  await missing.selectOption('pass');
  const plot = chart.locator('.chart-plot > svg, .chart-plot > figure > svg');
  await expect(plot).toHaveAttribute('aria-label', /Cross-correlation \(CCF\)/);
  await expect(chart.locator('.chart-summary')).toContainText('Observations used: 24');
  await setUiLocale(page, 'ja');
  await expect(controls.locator('label').filter({ hasText: '第1数値系列' })).toBeVisible();
  await expect(controls.locator('label').filter({ hasText: '第2数値系列' })).toBeVisible();
});


test('survival analysis fits Kaplan–Meier curves and renders confidence bands and a risk table', async ({ page }) => {
  await page.goto('/');
  const sidebar = page.locator('.sidebar');
  await searchAnalyses(page, 'kaplan meier');
  await selectAnalysis(page, 'survival');
  await expectVariable(page, 'survival-time-variable', 'followup');
  await expectVariable(page, 'survival-status-variable', 'event');
  await expectVariable(page, 'survival-group-variable', 'group');
  await expect(page.locator('#survival-rho')).toHaveValue('0');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  const results = page.locator('.rstats-formatted-output');
  await expect(results).toContainText('restricted mean', { timeout: 15000 });
  const plot = page.locator('.survival-plot');
  await expect(plot).toBeVisible();
  const plotHost = plot.locator('.survival-plot-host');
  await expect.poll(async () => (await plotHost.getAttribute('data-rendered')) || (await plotHost.getAttribute('data-render-error'))).toBe('true');
  await expect(plotHost.locator('svg').last()).toHaveAttribute('role', 'img');
  const riskTable = plot.locator('.survival-risk-table');
  await expect(riskTable.locator('tbody tr').first()).toBeVisible();
  await expect(riskTable).toContainText('At risk');
  await expect(riskTable).toContainText('Censored');
  await expect(riskTable).toContainText('Survival probability');
  const summary = plot.locator('.survival-summary-table');
  await expect(summary.locator('tbody tr')).toHaveCount(2);
  await expect(summary).toContainText('Median');
  await expect(summary).toContainText('Restricted mean');
  const comparison = page.locator('.survival-comparison');
  await expect(comparison).toBeVisible();
  await expect(comparison.locator('.survival-comparison-table tbody tr')).toHaveCount(2);
  await expect(comparison).toContainText('Log-rank test');
  await expect(comparison).toContainText('Chi-square');
  await page.locator('#survival-rho').fill('1');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.rstats-formatted-output')).toContainText('restricted mean', { timeout: 15000 });
  await expect(comparison).toContainText('Peto–Peto modified Gehan–Wilcoxon test');
  await setUiLocale(page, 'ja');
  await expect(plot).toContainText('リスク集合');
  await expect(riskTable).toContainText('リスク数');
  await expect(riskTable).toContainText('打ち切り');
  await expect(comparison).toContainText('生存曲線の群間比較');
  await expect(comparison).toContainText('Peto–Peto修正Gehan–Wilcoxon検定');
  await expect(plot.locator('.survival-summary-table tbody tr')).toHaveCount(2);
});


test('Cox proportional hazards analysis builds a formula and renders a hazard-ratio forest plot', async ({ page }) => {
  await page.goto('/');
  const sidebar = page.locator('.sidebar');
  await searchAnalyses(page, 'cox regression');
  await selectAnalysis(page, 'coxph');
  const formula = page.locator('#cox-formula');
  // Nothing stratifies unless asked: the treatment can be chosen as a covariate.
  await expect(formula).toHaveValue('Surv(`Follow-up (months)`, `Event indicator (1 = event, 0 = censored)`) ~ `Age (years)`');
  await expect(page.locator('#cox-predictors input[value="group"]')).toHaveCount(1);
  await page.locator('#cox-strata-variable').click();
  await page.locator('#cox-strata-variable-listbox [data-value="group"]').click();
  await expect(formula).toHaveValue('Surv(`Follow-up (months)`, `Event indicator (1 = event, 0 = censored)`) ~ `Age (years)` + strata(`Treatment group`)');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.rstats-formatted-output')).toContainText('Likelihood ratio test', { timeout: 15000 });
  const forest = page.locator('.result-figures');
  await expect(forest).toBeVisible();
  const host = forest.locator('[data-rendered], [data-render-error]').first();
  await expect.poll(async () => (await host.getAttribute('data-rendered')) || (await host.getAttribute('data-render-error'))).toBe('true');
  await expect(host.locator('svg')).toBeVisible();
  // Plain decimals on the axis, not 860m.
  await expect(host.locator('svg').getByText('0.9', { exact: true })).toBeVisible();
  await expect(host.locator('svg').getByText(/^[0-9.]+m$/)).toHaveCount(0);
  await expect(page.locator('[data-table="coefficients"] tbody tr')).toHaveCount(1);
  await expect(page.locator('[data-table="coefficients"]')).toContainText('Stratified by');
  await setUiLocale(page, 'ja');
  await expect(forest).toContainText('ハザード比');
});


test('Cox PH diagnostics render Schoenfeld residuals and a term test table', async ({ page }) => {
  await page.goto('/');
  const sidebar = page.locator('.sidebar');
  await searchAnalyses(page, 'cox regression');
  await selectAnalysis(page, 'coxph');
  await page.locator('#cox-strata-variable').click();
  await page.locator('#cox-strata-variable-listbox [data-value="group"]').click();
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.rstats-formatted-output')).toContainText('Likelihood ratio test', { timeout: 15000 });
  const diagnostics = page.locator('.cox-zph-diagnostics');
  await expect(diagnostics).toBeVisible();
  await expect(page.locator('[data-table="proportional"] tbody tr')).toHaveCount(2);
  const plot = diagnostics.locator('.cox-zph-plot-host');
  await expect.poll(async () => (await plot.getAttribute('data-rendered')) || (await plot.getAttribute('data-render-error'))).toBe('true');
  await expect(plot.locator('svg').last()).toHaveAttribute('role', 'img');
  await expect(page.locator('.cox-adjusted-survival-unavailable')).toContainText('Adjusted survival curves are unavailable');
  await writeFormula(page, 'cox-formula', 'Surv(`Follow-up`, Event) ~ Age');
  await page.locator('.more-options > summary').click();
  await page.locator('#cox-survival-conf-type').selectOption('plain');
  await page.locator('#cox-confidence').fill('0.9');
  await page.locator('#cox-survival-times').fill('0, 1');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.rstats-formatted-output')).toContainText('Likelihood ratio test', { timeout: 15000 });
  const adjusted = page.locator('.survival-plot');
  await expect(adjusted).toBeVisible();
  await expect(adjusted).toContainText('Cox-adjusted survival curves');
  await expect(adjusted.locator('.survival-summary-table')).toContainText('Median lower CI (90%)');
  const adjustedHost = adjusted.locator('.survival-plot-host');
  await expect.poll(async () => (await adjustedHost.getAttribute('data-rendered')) || (await adjustedHost.getAttribute('data-render-error'))).toBe('true');
  await expect(adjustedHost.locator('svg').last()).toHaveAttribute('role', 'img');
  await expect(adjusted.locator('.survival-summary-table tbody tr')).toHaveCount(1);
  await page.locator('#cox-add-profile').click();
  await page.locator('#cox-profile-label-0').fill('Younger');
  await page.locator('#cox-profile-0-Age').fill('55');
  await page.locator('#cox-add-profile').click();
  await page.locator('#cox-profile-label-1').fill('Older');
  await page.locator('#cox-profile-1-Age').fill('70');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.rstats-formatted-output')).toContainText('Likelihood ratio test', { timeout: 15000 });
  await expect(adjusted).toContainText('Younger');
  await expect(adjusted).toContainText('Older');
  await expect(adjusted.locator('.survival-summary-table tbody tr')).toHaveCount(2);
  const savedProfiles = await page.evaluate(() => {
    const records = window.__rStatsStudioTest.project().notebook;
    return records.find((record) => record.options?.coxSurvivalProfiles?.length === 2)?.options || {};
  });
  expect(savedProfiles.coxSurvivalProfiles).toHaveLength(2);
  expect(savedProfiles.coxSurvivalConfType).toBe('plain');
  expect(savedProfiles.coxConfLevel).toBe(0.9);
  expect(savedProfiles.coxSurvivalTimes).toBe('0, 1');
  await setUiLocale(page, 'ja');
  await expect(adjusted).toContainText('Cox回帰による調整生存曲線');
  await expect(diagnostics).toContainText('比例ハザード性の診断');
  await expect(page.locator('[data-table="proportional"]')).toContainText('全体');
});


test('competing risks displays cumulative incidence and Gray tests', async ({ page }) => {
  await page.goto('/');
  await searchAnalyses(page, 'competing risks');
  await selectAnalysis(page, 'cuminc');
  await expect(page.locator('#cuminc-time-variable')).toBeVisible();
  await chooseVariable(page, 'cuminc-group-variable', 'group');
  await page.locator('#cuminc-times').fill('0, 1');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.rstats-formatted-output')).toContainText('Gray tests:', { timeout: 15000 });
  await expect(page.locator('.survival-plot-host svg[role="img"]').first()).toBeVisible();
  await expect(page.locator('.cuminc-result-details')).toContainText('Gray tests');
  await expect(page.locator('.cuminc-result-details')).toContainText('Cumulative incidence at requested times');
  await expect(page.locator('.cuminc-result-details')).toContainText('Variance at requested times');
  await setUiLocale(page, 'ja');
  await expect(page.locator('.survival-plot')).toContainText('累積発生率曲線');
  await expect(page.locator('.cuminc-result-details')).toContainText('Gray検定');
  await expect(page.locator('.rstats-formatted-output')).toContainText('Gray 検定');
});

test('survival and Cox options survive Notebook persistence and reload', async ({ page }) => {
  await page.goto('/');
  await searchAnalyses(page, 'kaplan meier');
  await selectAnalysis(page, 'survival');
  await page.locator('#survival-function').selectOption('event');
  await page.locator('#survival-rho').fill('1');
  await page.locator('.more-options > summary').click();
  await page.locator('#survival-ctype').selectOption('2');
  await page.locator('#survival-stype').selectOption('2');
  await page.locator('#survival-robust').selectOption('true');
  await page.locator('#survival-rmean').selectOption('custom');
  await page.locator('#survival-rmean-limit').fill('12.5');
  await page.locator('#survival-conf-type').selectOption('plain');
  await page.locator('#survival-conf-int').fill('0.9');
  await page.locator('#survival-scale').fill('365.25');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.rstats-formatted-output')).toContainText('restricted mean', { timeout: 15000 });
  await expect(page.locator('.survival-summary-table')).toContainText('Median lower CI (90%)');
  await expect.poll(() => page.evaluate(() => {
    const records = window.__rStatsStudioTest.project().notebook;
    return records[0]?.options?.survivalFun + ':' + records[0]?.options?.survivalRho;
  })).toBe('event:1');
  const savedSurvival = await page.evaluate(() => window.__rStatsStudioTest.project().notebook[0]?.options || {});
  expect(savedSurvival.survivalCtype).toBe(2);
  expect(savedSurvival.survivalStype).toBe(2);
  expect(savedSurvival.survivalRobust).toBe('true');
  expect(savedSurvival.survivalRmean).toBe('custom');
  expect(savedSurvival.survivalRmeanLimit).toBe(12.5);
  expect(savedSurvival.survivalConfType).toBe('plain');
  expect(savedSurvival.survivalConfInt).toBe(0.9);
  expect(savedSurvival.survivalScale).toBe(365.25);
  await saveInBrowser(page);
  await page.reload();
  await expect(page.locator('#survival-function')).toHaveValue('event');
  await expect(page.locator('#survival-rho')).toHaveValue('1');
  await page.locator('.more-options > summary').click();
  await expect(page.locator('#survival-ctype')).toHaveValue('2');
  await expect(page.locator('#survival-stype')).toHaveValue('2');
  await expect(page.locator('#survival-robust')).toHaveValue('true');
  await expect(page.locator('#survival-rmean')).toHaveValue('custom');
  await expect(page.locator('#survival-rmean-limit')).toHaveValue('12.5');
  await expect(page.locator('#survival-conf-type')).toHaveValue('plain');
  await expect(page.locator('#survival-conf-int')).toHaveValue('0.9');
  await expect(page.locator('#survival-scale')).toHaveValue('365.25');
  await page.locator('#survival-stype').selectOption('1');
  await page.locator('#survival-ctype').selectOption('1');
  await page.locator('#survival-robust').selectOption('auto');
  await page.locator('#survival-rmean').selectOption('common');
  await page.locator('#survival-conf-type').selectOption('log');
  await page.locator('#survival-conf-int').fill('0.95');
  await page.locator('#survival-scale').fill('1');
  await chooseVariable(page, 'survival-weights-variable', { index: 1 });
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.rstats-formatted-output')).toContainText('restricted mean', { timeout: 15000 });
  await expect(page.locator('.survival-comparison')).toHaveCount(0);
  await expect(page.locator('body')).toContainText('Group comparison is unavailable with start times or case weights');

  await searchAnalyses(page, 'cox regression');
  await selectAnalysis(page, 'coxph');
  await page.locator('.more-options > summary').click();
  await page.locator('#cox-ties').selectOption('breslow');
  await page.locator('#cox-confidence').fill('0.9');
  await page.getByRole('checkbox', { name: 'Use robust (sandwich) variance' }).check();
  await page.locator('#cox-zph-transform').selectOption('rank');
  await page.getByRole('checkbox', { name: 'Include global proportional-hazards test' }).uncheck();
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.rstats-formatted-output')).toContainText('Likelihood ratio test', { timeout: 15000 });
  const hazards = page.locator('[data-table="coefficients"]');
  for (const text of ['90% CI', 'Ties: Breslow', 'Robust standard errors']) await expect(hazards).toContainText(text);
  await expect.poll(() => page.evaluate(() => {
    const records = window.__rStatsStudioTest.project().notebook;
    return records[0]?.options?.coxTies;
  })).toBe('breslow');
  const saved = await page.evaluate(() => window.__rStatsStudioTest.project().notebook[0]?.options || {});
  expect(saved.coxConfLevel).toBe(0.9);
  expect(saved.coxRobust).toBe(true);
  expect(saved.coxZphTransform).toBe('rank');
  expect(saved.coxZphGlobal).toBe(false);
  await saveInBrowser(page);
  await page.reload();
  await expect(page.locator('#cox-ties')).toHaveValue('breslow');
  await expect(page.locator('#cox-confidence')).toHaveValue('0.9');
  await expect(page.locator('#cox-zph-transform')).toHaveValue('rank');
  await page.locator('.more-options > summary').click();
  await expect(page.getByRole('checkbox', { name: 'Include global proportional-hazards test' })).toBeVisible();
  await expect(page.locator('#cox-zph-global')).not.toBeChecked();
});

test('quality-control workflows render Shewhart, CUSUM and EWMA charts from rStats.js', async ({ page }) => {
  await page.goto('/');
  await searchAnalyses(page, 'control chart');
  await selectAnalysis(page, 'quality-control');
  await expectVariable(page, 'quality-value-variable', 'score');
  await page.locator('#quality-lsl').fill('10');
  await page.locator('#quality-usl').fill('40');
  await page.locator('#quality-target').fill('25');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  const results = page.locator('.quality-control-results');
  await expect(results).toBeVisible();
  await expect(results.locator('.quality-control-plot-host svg')).toHaveAttribute('role', 'img');
  await expect(results.locator('.process-capability-table tbody tr')).toHaveCount(5);
  await chooseVariable(page, 'quality-new-data', 'age');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(results.locator('.quality-control-meta').first()).toContainText('Phase-II observations: 24');
  await chooseVariable(page, 'quality-new-data', '');
  await chooseVariable(page, 'quality-subgroup', 'group');
  await expect(page.locator('#quality-qcc-type')).toHaveValue('xbar');
  await chooseVariable(page, 'quality-new-data', 'age');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(results.locator('.quality-control-meta').first()).toContainText('Phase-II observations: 2');
  await chooseVariable(page, 'quality-new-data', '');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(results.locator('h3')).toContainText('X-bar');
  for (const type of ['R', 'S']) {
    await page.locator('#quality-qcc-type').selectOption(type);
    await page.getByRole('button', { name: /Run analysis/ }).click();
    await expect(results.locator('h3')).toContainText(type === 'R' ? 'R chart' : 'S chart');
  }
  await chooseVariable(page, 'quality-value-variable', 'event');
  for (const type of ['p', 'np', 'c']) {
    await page.locator('#quality-qcc-type').selectOption(type);
    await page.getByRole('button', { name: /Run analysis/ }).click();
    await expect(results.locator('h3')).toContainText(type + ' chart');
  }
  await page.locator('#quality-qcc-type').selectOption('u');
  await chooseVariable(page, 'quality-size-variable', 'age');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(results.locator('h3')).toContainText('u chart');
  await chooseVariable(page, 'quality-subgroup', '');
  await chooseVariable(page, 'quality-value-variable', 'age');
  await page.locator('#quality-qcc-type').selectOption('g');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(results.locator('h3')).toContainText('g chart');
  await page.locator('#quality-chart-type').selectOption('cusum');
  await page.locator('.more-options > summary').click();
  await page.locator('#quality-head-start').fill('0.5');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(results.locator('h3')).toContainText('CUSUM');
  await expect(results.locator('.quality-control-plot-host svg')).toHaveAttribute('role', 'img');
  await page.locator('#quality-chart-type').selectOption('ewma');
  await page.locator('#quality-lambda').fill('0.3');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(results.locator('h3')).toContainText('EWMA');
  await expect(results.locator('.quality-control-plot-host svg')).toHaveAttribute('role', 'img');
});

test('quality-control Notebook replay preserves subgroup, phase-II and capability options', async ({ page }) => {
  await page.goto('/');
  await searchAnalyses(page, 'control chart');
  await selectAnalysis(page, 'quality-control');
  await chooseVariable(page, 'quality-subgroup', 'group');
  await chooseVariable(page, 'quality-new-data', 'age');
  await page.locator('#quality-lsl').fill('10');
  await page.locator('#quality-usl').fill('40');
  await page.locator('#quality-target').fill('25');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.quality-control-results')).toBeVisible();

  const notebook = page.locator('.notebook-inspector');
  await expect(notebook.locator('.notebook-block')).toHaveCount(1);
  const original = await page.evaluate(() => window.__rStatsStudioTest.project().notebook[0]);
  expect(original.options.qualityQccType).toBe('xbar');
  expect(original.options.qualitySubgroupVariable).toBe('group');
  expect(original.options.qualityNewDataVariable).toBe('age');
  expect(original.options.qualityLSL).toBe(10);
  expect(original.options.qualityUSL).toBe(40);
  expect(original.options.qualityTarget).toBe(25);
  expect(original.result.values.newstatistics).toHaveLength(2);
  expect(original.result.capability.indices.names).toContain('Cp');

  await saveInBrowser(page);
  await page.reload();
  await expect(notebook.locator('.notebook-block')).toHaveCount(1);
  await notebook.locator('.notebook-block-open').first().click();
  await page.evaluate(() => window.__rStatsStudioTest.rerun());
  await expectNotebookLatest(notebook);
  const replay = await page.evaluate(() => window.__rStatsStudioTest.project().notebook[0]);
  expect(replay.options.qualitySubgroupVariable).toBe('group');
  expect(replay.options.qualityNewDataVariable).toBe('age');
  expect(replay.result.values.newstatistics).toHaveLength(2);
  expect(replay.result.capability.indices.names).toContain('Cp');
});

test('quality-control handles missing subgroups, missing measurements, invalid binary data and limits', async ({ page }) => {
  const rows = [
    { __rowId: 'qc-1', Subject: 'S1', Group: null, Score: 10, Count: 1, Size: 10, Event: 0 },
    { __rowId: 'qc-2', Subject: 'S2', Group: 'A', Score: 11, Count: 2, Size: 10, Event: 1 },
    { __rowId: 'qc-3', Subject: 'S3', Group: 'A', Score: null, Count: 1, Size: 10, Event: 0 },
    { __rowId: 'qc-4', Subject: 'S4', Group: 'A', Score: 13, Count: 0, Size: 10, Event: 2 },
    { __rowId: 'qc-5', Subject: 'S5', Group: 'A', Score: 14, Count: 3, Size: 10, Event: 1 },
    { __rowId: 'qc-6', Subject: 'S6', Group: 'A', Score: 15, Count: 1, Size: 10, Event: 0 },
    { __rowId: 'qc-7', Subject: 'S7', Group: 'B', Score: 20, Count: 1, Size: 0, Event: 0 },
    { __rowId: 'qc-8', Subject: 'S8', Group: 'B', Score: 21, Count: 2, Size: 0, Event: 1 },
    { __rowId: 'qc-9', Subject: 'S9', Group: 'B', Score: 22, Count: 1, Size: 0, Event: 0 },
    { __rowId: 'qc-10', Subject: 'S10', Group: 'B', Score: 23, Count: 2, Size: 0, Event: 1 },
    { __rowId: 'qc-11', Subject: 'S11', Group: 'B', Score: 24, Count: 1, Size: 0, Event: 0 },
    { __rowId: 'qc-12', Subject: 'S12', Group: 'B', Score: 25, Count: 2, Size: 0, Event: 1 },
  ];
  const project = {
    format: 'rstats-studio-project',
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    software: { name: 'rStats Studio', version: 'test' },
    preferences: { locale: 'en' },
    dataset: {
      id: 'quality-control-edge-cases',
      name: 'Quality control edge cases',
      variables: [
        { id: 'subject', name: 'Subject', type: 'text', role: 'id' },
        { id: 'group', name: 'Group', type: 'factor', role: 'nominal' },
        { id: 'score', name: 'Score', type: 'number', role: 'continuous' },
        { id: 'count', name: 'Count', type: 'integer', role: 'continuous' },
        { id: 'size', name: 'Size', type: 'integer', role: 'continuous' },
        { id: 'event', name: 'Event', type: 'integer', role: 'nominal' },
      ],
      rows,
    },
    notebook: [],
    datasetHistory: { undo: [], redo: [] },
    datasetAudit: [],
  };
  await page.goto('/');
  await page.locator('input.work-menu-file').setInputFiles({
    name: 'quality-control-edge-cases.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(project)),
  });
  await expect(page.locator('.analysis-worksheet-heading')).toContainText('12 rows');
  await searchAnalyses(page, 'control chart');
  await selectAnalysis(page, 'quality-control');
  await chooseVariable(page, 'quality-subgroup', 'group');
  await page.locator('.more-options > summary').click();
  await page.locator('#quality-limits').fill('0');
  await page.locator('#quality-limits-1').fill('100');
  await page.locator('#quality-limits-1').blur();
  await page.getByRole('button', { name: /Run analysis/ }).click();
  const results = page.locator('.quality-control-results');
  await expect(results.locator('.quality-control-plot-host svg')).toHaveAttribute('role', 'img');
  await page.locator('#quality-limits').fill('');
  await page.locator('#quality-limits-1').fill('');
  await page.locator('#quality-limits-1').blur();
  await page.locator('#quality-confidence').fill('0.9');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(results.locator('.quality-control-plot-host svg')).toHaveAttribute('role', 'img');

  await chooseVariable(page, 'quality-value-variable', 'event');
  await page.locator('#quality-qcc-type').selectOption('p');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.getByRole('alert')).toContainText('only 0 and 1');

  await chooseVariable(page, 'quality-value-variable', 'count');
  await page.locator('#quality-qcc-type').selectOption('u');
  await chooseVariable(page, 'quality-size-variable', 'size');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.getByRole('alert')).toContainText('positive integers');
});

test('Bland-Altman agreement analysis uses rStats.js and renders plot data', async ({ page }) => {
  await page.goto('/');
  await searchAnalyses(page, 'Bland-Altman');
  await selectAnalysis(page, 'bland-altman');
  await expectVariable(page, 'bland-altman-x', 'score');
  await expectVariable(page, 'bland-altman-y', 'followup');
  await page.locator('#bland-altman-ci-method').selectOption('exact');
  await page.locator('#bland-altman-confidence').fill('0.9');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.rstats-formatted-output')).not.toBeEmpty({ timeout: 15000 });
  const results = page.locator('.bland-altman-results');
  await expect(results).toBeVisible();
  await expect(page.locator('[data-table="agreementLimits"] tbody tr')).toHaveCount(3);
  const plot = results.locator('.bland-altman-plot-host');
  await expect.poll(async () => (await plot.getAttribute('data-rendered')) || (await plot.getAttribute('data-render-error'))).toBe('true');
  await expect(plot.locator('svg[role="img"]')).toBeVisible();
});

test('generalized linear model builds a formula and renders coefficients and residual diagnostics', async ({ page }) => {
  await page.goto('/');
  const sidebar = page.locator('.sidebar');
  await searchAnalyses(page, 'generalized linear model');
  await selectAnalysis(page, 'glm');
  await expect(page.locator('#glm-formula')).toHaveValue('`Outcome score` ~ `Age (years)`');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.rstats-formatted-output')).toContainText('Null deviance:', { timeout: 15000 });
  const results = page.locator('.glm-results');
  await expect(results).toBeVisible();
  await expect(page.locator('[data-table="coefficients"] tbody tr')).toHaveCount(2);
  const calibration = results.locator('.glm-calibration-host');
  await expect.poll(async () => (await calibration.getAttribute('data-rendered')) || (await calibration.getAttribute('data-render-error'))).toBe('true');
  await expect(calibration.locator('svg')).toHaveAttribute('role', 'img');
  const plot = results.locator('.glm-plot-host:not(.glm-calibration-host)');
  await expect.poll(async () => (await plot.getAttribute('data-rendered')) || (await plot.getAttribute('data-render-error'))).toBe('true');
  await expect(plot.locator('svg[role="img"]')).toBeVisible();
  await page.locator('#glm-family').selectOption('binomial');
  await expect(page.locator('#glm-link')).toHaveValue('logit');
  await setUiLocale(page, 'ja');
  await expect(page.locator('[data-table="fit"]')).toContainText('モデルの当てはまり');
});


test('GLM family controls update links and validate binomial response values', async ({ page }) => {
  await page.goto('/');
  await searchAnalyses(page, 'generalized linear model');
  await selectAnalysis(page, 'glm');
  await page.locator('#glm-family').selectOption('binomial');
  await expect(page.locator('#glm-link')).toHaveValue('logit');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.getByRole('alert')).toContainText('exactly two values', { timeout: 10000 });
  await page.locator('#glm-family').selectOption('poisson');
  await expect(page.locator('#glm-link')).toHaveValue('log');
});


test('GLM advanced options pass through to rStats.js and execute a weighted offset model', async ({ page }) => {
  await page.goto('/');
  await searchAnalyses(page, 'generalized linear model');
  await selectAnalysis(page, 'glm');
  await writeFormula(page, 'glm-formula', 'Score ~ Age + factor(Group)');
  await page.locator('.more-options > summary').click();
  await chooseVariable(page, 'glm-weights', 'age');
  await chooseVariable(page, 'glm-offset', 'followup');
  await page.locator('#glm-na-action').selectOption('exclude');
  await page.locator('#glm-contrast').selectOption('contr.sum');
  await page.locator('#glm-epsilon').fill('0.000001');
  await page.locator('#glm-maxit').fill('80');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.rstats-formatted-output')).toContainText('Null deviance:', { timeout: 15000 });
  await expect(page.locator('.glm-results')).toBeVisible();
  await expect(page.locator('[data-table="coefficients"] thead th')).toHaveCount(6);
  await expect(page.locator('[data-table="coefficients"]')).toContainText('Offset: ');
  expect(await page.locator('.glm-anova-table tbody tr').count()).toBeGreaterThan(1);
  await expect(page.locator('[data-table="coefficients"]')).not.toContainText('Profile-likelihood intervals could not be calculated');
});

test('GLM exposes quasi and negative-binomial families with engine-defined options', async ({ page }) => {
  await page.goto('/');
  await searchAnalyses(page, 'generalized linear model');
  await selectAnalysis(page, 'glm');
  await page.locator('#glm-show-confint').uncheck();
  await page.locator('#glm-show-anova').uncheck();
  await page.locator('#glm-family').selectOption('quasi');
  await page.locator('#glm-quasi-variance').selectOption('mu^2');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.rstats-formatted-output')).toContainText('AIC: NA', { timeout: 15000 });
  await page.locator('#glm-family').selectOption('negative.binomial');
  await page.locator('#glm-link').selectOption('log');
  await expect(page.locator('#glm-link')).toHaveValue('log');
  await page.locator('#glm-theta').fill('2');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.rstats-formatted-output')).toContainText('negative.binomial', { timeout: 15000 });
});

test('meta-analysis fits study effects and renders forest and funnel plots', async ({ page }) => {
  await page.goto('/');
  await searchAnalyses(page, 'meta-analysis');
  await selectAnalysis(page, 'meta');
  await loadExample(page, 'meta-builtin');
  await expectVariable(page, 'meta-effect-variable', 'effect');
  await expectVariable(page, 'meta-se-variable', 'se');
  await page.locator('.more-options > summary').click();
  // The normal approximation, with studies that differ: the result says that its interval may be too narrow.
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.meta-interval-note')).toContainText('Hartung–Knapp', { timeout: 15000 });
  await page.locator('#meta-tau-ci').selectOption('J');
  await page.locator('#meta-random-ci').selectOption('HK');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.rstats-formatted-output')).toContainText('random effects', { timeout: 15000 });
  const results = page.locator('.meta-results');
  await expect(results).toBeVisible();
  await expect(results.locator('.meta-pooled-table tbody tr')).toHaveCount(3);
  await expect(results.locator('.meta-study-table-wrap tbody tr')).toHaveCount(8);
  await expect(results.locator('.meta-stats')).toContainText('Hartung–Knapp');
  await expect(results.locator('.meta-interval-note')).toHaveCount(0);
  const forest = results.locator('.meta-forest-host');
  const funnel = results.locator('.meta-plot-host').last();
  await expect.poll(async () => (await forest.getAttribute('data-rendered')) || (await forest.getAttribute('data-render-error'))).toBe('true');
  await expect.poll(async () => (await funnel.getAttribute('data-rendered')) || (await funnel.getAttribute('data-render-error'))).toBe('true');
  await expect(forest.locator('svg')).toHaveAttribute('role', 'img');
  await expect(funnel.locator('svg')).toHaveAttribute('role', 'img');
  await setUiLocale(page, 'ja');
  await expect(results).toContainText('統合推定値');
  await expect(results).toContainText('フォレストプロット');
});


test('network meta-analysis fits connected treatment contrasts and renders the network graph', async ({ page }) => {
  await page.goto('/');
  await searchAnalyses(page, 'network meta-analysis');
  await selectAnalysis(page, 'network-meta');
  await loadExample(page, 'network-meta-builtin');
  await expectVariable(page, 'network-treatment1', 'treatment1');
  await expectVariable(page, 'network-treatment2', 'treatment2');
  await expect(page.locator('#network-reference')).toHaveValue('A');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.rstats-formatted-output')).toContainText('Q (inconsistency)', { timeout: 15000 });
  const results = page.locator('.network-meta-results');
  await expect(results).toBeVisible();
  await expect(results.locator('.network-meta-estimates tbody tr')).toHaveCount(2);
  await expect(results.locator('.network-meta-ranking tbody tr')).toHaveCount(3);
  await expect(results.locator('.network-meta-split tbody tr')).toHaveCount(3);
  await expect(results.locator('.network-meta-league tbody tr')).toHaveCount(3);
  await expect(results).toContainText('Treatment ranking (P-scores)');
  await expect(results).toContainText('Direct versus indirect evidence');
  const graph = results.locator('.network-meta-graph');

  await expect.poll(async () => (await graph.getAttribute('data-rendered')) || (await graph.getAttribute('data-render-error'))).toBe('true');
  await expect(graph.locator('svg')).toHaveAttribute('role', 'img');
  await setUiLocale(page, 'ja');
  await expect(results).toContainText('治療ネットワーク図');
  await expect(results).toContainText('基準治療に対するネットワーク推定値');
  await expect(results).toContainText('治療順位（P-score）');
  await expect(results).toContainText('直接エビデンスと間接エビデンスの比較');
});


test('meta-regression estimates a continuous study-level moderator and displays diagnostics', async ({ page }) => {
  await page.goto('/');
  await searchAnalyses(page, 'meta-regression');
  await selectAnalysis(page, 'meta-regression');
  await loadExample(page, 'meta-regression-builtin');
  await expectVariable(page, 'meta-reg-effect-variable', 'effect');
  await expectVariable(page, 'meta-reg-se-variable', 'se');
  await expect(page.locator('#meta-reg-moderator-variable input[type="checkbox"]:checked')).toHaveValue('moderator');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.rstats-formatted-output')).toContainText('Test of moderators', { timeout: 15000 });
  const results = page.locator('.meta-regression-results');
  await expect(results).toBeVisible();
  await expect(results.locator('.meta-regression-table tbody tr')).toHaveCount(2);
  await expect(results).toContainText('Residual heterogeneity');
  await expect(results).toContainText('Omnibus moderator test');
  await setUiLocale(page, 'ja');
  await expect(results).toContainText('回帰係数');
  await expect(results).toContainText('残差異質性');
});


test('subgroup meta-analysis pools categorical study groups and reports between-group tests', async ({ page }) => {
  await page.goto('/');
  await searchAnalyses(page, 'subgroup meta-analysis');
  await selectAnalysis(page, 'meta-subgroup');
  await loadExample(page, 'meta-subgroup-builtin');
  await expectVariable(page, 'meta-subgroup-effect-variable', 'effect');
  await expectVariable(page, 'meta-subgroup-se-variable', 'se');
  await expectVariable(page, 'meta-subgroup-variable', 'subgroup');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.rstats-formatted-output')).toContainText('Between groups (random effects)', { timeout: 15000 });
  const results = page.locator('.meta-subgroup-results');
  await expect(results).toBeVisible();
  await expect(results.locator('.meta-subgroup-table tbody tr')).toHaveCount(3);
  await expect(results).toContainText('Between-subgroup Q (common effect)');
  await expect(results).toContainText('Within-subgroup Q');
  await setUiLocale(page, 'ja');
  await expect(results).toContainText('サブグループ別の統合推定値');
  await expect(results).toContainText('サブグループ間Q（共通効果）');
});


test('publication-bias diagnostics run Egger and trim-and-fill and localize results', async ({ page }) => {
  await page.goto('/');
  await searchAnalyses(page, 'publication bias');
  await selectAnalysis(page, 'publication-bias');
  await loadExample(page, 'publication-bias-builtin');
  await expectVariable(page, 'meta-bias-effect-variable', 'effect');
  await expectVariable(page, 'meta-bias-se-variable', 'se');
  await expect(page.locator('#meta-bias-method')).toHaveValue('Egger');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.rstats-formatted-output')).toContainText('Linear regression test of funnel plot asymmetry', { timeout: 15000 });
  const results = page.locator('.publication-bias-results');
  await expect(results).toBeVisible();
  await expect(results).toContainText('Egger regression test');
  await expect(results.locator('.publication-bias-trimfill')).toBeVisible();
  await expect(results.locator('.publication-bias-table tbody tr')).toHaveCount(2);
  await page.locator('#meta-bias-method').selectOption('Begg');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(results).toContainText('Begg rank-correlation test');
  await setUiLocale(page, 'ja');
  await expect(results).toContainText('ファンネルプロットの非対称性検定');
  await expect(results).toContainText('Beggでは標準偏差');
  await expect(results).toContainText('Trim-and-fill感度分析');
});


test('meta-analysis influence diagnostics show leave-one-out estimates and Baujat coordinates', async ({ page }) => {
  await page.goto('/');
  await searchAnalyses(page, 'meta-analysis influence');
  await selectAnalysis(page, 'meta-influence');
  await loadExample(page, 'meta-influence-builtin');
  await expectVariable(page, 'meta-influence-effect-variable', 'effect');
  await expectVariable(page, 'meta-influence-se-variable', 'se');
  await expectVariable(page, 'meta-influence-study-variable', 'study');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.rstats-formatted-output')).toContainText('Omitting Study A', { timeout: 15000 });
  const results = page.locator('.meta-influence-results');
  await expect(results).toBeVisible();
  await expect(results.locator('.meta-influence-loo-table tbody tr')).toHaveCount(8);
  await expect(results.locator('.estimates-plot-host svg[role="img"]')).toHaveCount(1);
  await expect(results.locator('.baujat-plot-host svg[role="img"] circle')).toHaveCount(8);
  await expect(results.locator('.meta-influence-baujat-table tbody tr')).toHaveCount(8);
  await setUiLocale(page, 'ja');
  await expect(results).toContainText('1研究ずつ除外する解析');
  await expect(results).toContainText('Baujat影響度プロット');
});


test('cumulative meta-analysis respects selected study order and displays cumulative confidence intervals', async ({ page }) => {
  await page.goto('/');
  await searchAnalyses(page, 'cumulative meta-analysis');
  await selectAnalysis(page, 'meta-cumulative');
  await loadExample(page, 'meta-cumulative-builtin');
  await expectVariable(page, 'meta-cumulative-effect-variable', 'effect');
  await expectVariable(page, 'meta-cumulative-se-variable', 'se');
  await expectVariable(page, 'meta-cumulative-study-variable', 'study');
  await chooseVariable(page, 'meta-cumulative-order-variable', 'study');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.rstats-formatted-output')).toContainText('Adding Study', { timeout: 15000 });
  const results = page.locator('.meta-cumulative-results');
  await expect(results).toBeVisible();
  await expect(results.locator('.meta-cumulative-table tbody tr')).toHaveCount(8);
  await expect(results.locator('.estimates-plot-host svg[role="img"]')).toHaveCount(1);
  await expect(results).toContainText('Study');
  await setUiLocale(page, 'ja');
  await expect(results).toContainText('累積統合推定値');
  await expect(results).toContainText('研究の順序');
});


test('the order of an ARIMA model is that of the card that is shown', async ({ page }) => {
  await page.goto('/');
  await selectAnalysis(page, 'arima');
  await loadExample(page, 'arima-builtin');
  const model = page.locator('.arima-results dl dd').first();
  const run = page.getByRole('button', { name: /Run analysis/ });
  await run.click();
  await expect(model).toContainText(',1,', { timeout: 20000 });
  const first = await model.innerText();
  await page.locator('#arima-seasonal-d').fill('0');
  await run.click();
  const cards = page.locator('#research-notebook .notebook-block-open');
  await expect(cards).toHaveCount(2, { timeout: 20000 });
  await expect(model).not.toHaveText(first);
  const second = await model.innerText();
  const shown = [];
  for (const i of [0, 1]) { await cards.nth(i).click(); await page.waitForTimeout(500); shown.push(await model.innerText()); }
  expect(shown.sort()).toEqual([first, second].sort());
});

test('ARIMA workflow fits a seasonal model and renders forecast intervals', async ({ page }) => {
  await page.goto('/');
  await searchAnalyses(page, 'ARIMA');
  await selectAnalysis(page, 'arima');
  await loadExample(page, 'arima-builtin');
  await expectVariable(page, 'arima-value-variable', 'value');
  await expectVariable(page, 'arima-order-variable', 'period');
  await expect(page.locator('#arima-frequency')).toHaveValue('12');
  await expect(page.locator('#arima-seasonal-d')).toHaveValue('1');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect.poll(async () => (await page.locator('.rstats-formatted-output').count()) + (await page.locator('.error-banner').count()), { timeout: 20000 }).toBeGreaterThan(0);
  const runError = page.locator('.error-banner');
  if (await runError.count()) throw new Error('ARIMA analysis failed: ' + (await runError.textContent()));
  await expect(page.locator('.rstats-formatted-output')).toContainText('log likelihood');
  const results = page.locator('.arima-results');
  await expect(results).toBeVisible();
  await expect(results.locator('.arima-forecast-table tbody tr')).toHaveCount(12);
  await expect(results.locator('.forecast-plot-host svg[role="img"]')).toHaveAttribute('role', 'img');
  await expect(results.locator('.arima-diagnostics')).toBeVisible();
  const diagnosticCharts = results.locator('.arima-diagnostic-charts svg[role="img"]');
  await diagnosticCharts.nth(1).waitFor({ timeout: 10000 }).catch(() => {});
  if (await diagnosticCharts.count() !== 2) {
    throw new Error('ARIMA diagnostic charts unavailable: ' + (await results.locator('.arima-diagnostics').innerText()));
  }
  await expect(results).toContainText('Ljung–Box statistic');
  await expect(results).toContainText('In-sample accuracy');
  await expect(results).toContainText('AICc');
  await setUiLocale(page, 'ja');
  await expect(results).toContainText('ARIMAモデルの推定結果');
  await expect(results).toContainText('残差診断');
  await expect(results).toContainText('残差の自己相関（ACF）');
  await expect(results.locator('.forecast-plot-host svg[role="img"]')).toHaveAttribute('aria-label', '観測系列とARIMA予測');
  await setUiLocale(page, 'en');
  await page.locator('#arima-mode').selectOption('auto');
  await page.locator('.more-options > summary').click();
  await page.locator('#arima-nmodels').fill('12');
  await page.locator('#arima-max-p').fill('2');
  await page.locator('#arima-max-q').fill('2');
  await page.locator('#arima-max-seasonal-p').fill('1');
  await page.locator('#arima-max-seasonal-q').fill('1');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.rstats-formatted-output')).toContainText('log likelihood', { timeout: 20000 });
  await expect(results.locator('.arima-search-trace')).toBeVisible();
  await expect.poll(async () => results.locator('.arima-trace-table tbody tr').count()).toBeGreaterThan(0);
  await setUiLocale(page, 'ja');
  await expect(results).toContainText('自動ARIMA探索の履歴');
});


test('ETS workflow selects a model, fits the series, and renders forecast intervals', async ({ page }) => {
  await page.goto('/');
  await searchAnalyses(page, 'exponential smoothing');
  await selectAnalysis(page, 'ets');
  await loadExample(page, 'ets-builtin');
  await expectVariable(page, 'ets-value-variable', 'value');
  await expectVariable(page, 'ets-order-variable', 'period');
  await expect(page.locator('#ets-frequency')).toHaveValue('12');
  await expect(page.locator('#ets-model')).toHaveValue('ZZN');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect.poll(async () => (await page.locator('.rstats-formatted-output').count()) + (await page.locator('.error-banner').count()), { timeout: 30000 }).toBeGreaterThan(0);
  const etsError = page.locator('.error-banner');
  if (await etsError.count()) throw new Error('ETS analysis failed: ' + (await etsError.textContent()));
  await expect(page.locator('.rstats-formatted-output')).toContainText('ETS(A,A,N)');
  const results = page.locator('.ets-results');
  await expect(results).toBeVisible();
  await expect(results).toContainText('ETS(');
  await expect(results.locator('.ets-diagnostics')).toContainText('Ljung–Box');
  await expect(results.locator('.ets-diagnostic-charts svg[role="img"]')).toHaveCount(2);
  await expect(results.locator('.ets-forecast-table tbody tr')).toHaveCount(12);
  await expect(results.locator('.forecast-plot-host svg[role="img"]')).toHaveAttribute('role', 'img');
  await expect(results).toContainText('AICc');
  await setUiLocale(page, 'ja');
  await expect(results).toContainText('ETSモデルの推定結果');
  await expect(results.locator('.ets-diagnostics')).toContainText('残差診断');
  await expect(results.locator('.ets-diagnostics')).toContainText('残差の自己相関');
  await expect(results.locator('.forecast-plot-host svg[role="img"]')).toHaveAttribute('aria-label', '観測系列とETS予測');
  await expect(results).toContainText('予測区間の信頼水準');
  await setUiLocale(page, 'en');
  await page.locator('#ets-model').selectOption('AAA');
  await page.locator('#ets-damped').selectOption('no');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.rstats-formatted-output')).toContainText('ETS(A,A,A)', { timeout: 30000 });
  await expect(results).toContainText('ETS(A,A,A)');
});


test('rolling-origin ETS validation reports horizon-specific accuracy in English and Japanese', async ({ page }) => {
  await page.goto('/');
  await searchAnalyses(page, 'rolling-origin forecast validation');
  await selectAnalysis(page, 'tscv');
  await loadExample(page, 'tscv-builtin');
  await expectVariable(page, 'tscv-value-variable', 'value');
  await expectVariable(page, 'tscv-order-variable', 'period');
  await expect(page.locator('#tscv-initial-window')).toHaveValue('24');
  await expect(page.locator('#tscv-model')).toHaveValue('ZZN');
  const run = page.getByRole('button', { name: /Run analysis/ });
  await expect(run).toBeEnabled();
  await run.click();
  await expect.poll(async () => (await page.locator('.tscv-results').count()) + (await page.locator('.error-banner').count()), { timeout:30000 }).toBeGreaterThan(0);
  const error = page.locator('.error-banner');
  if (await error.count()) throw new Error('Rolling-origin validation failed: ' + (await error.textContent()));
  const results = page.locator('.tscv-results');
  await expect(results).toBeVisible();
  await expect(results.locator('tbody tr')).toHaveCount(4);
  await expect(results).toContainText('RMSE');
  await expect(results.locator('.tscv-plot-host svg[role="img"]')).toHaveCount(1);
  await setUiLocale(page, 'ja');
  await expect(results).toContainText('ローリングオリジン交差検証');
  await expect(results).toContainText('予測期間別RMSE');
  await setUiLocale(page, 'en');
  await page.locator('#tscv-family').selectOption('arima');
  await expect(page.locator('#tscv-arima-p')).toBeVisible();
  await page.locator('#tscv-arima-p').fill('0');
  await page.locator('#tscv-arima-d').fill('1');
  await page.locator('#tscv-arima-q').fill('0');
  await run.click();
  await expect(results).toContainText('ARIMA(0,1,0)', { timeout:30000 });
  await expect(results.locator('tbody tr')).toHaveCount(4);
  await page.locator('#tscv-arima-mode').selectOption('auto');
  await page.locator('.more-options > summary').click();
  await page.locator('#tscv-auto-nmodels').fill('4');
  await page.locator('#tscv-auto-max-p').fill('1');
  await page.locator('#tscv-auto-max-q').fill('1');
  await page.locator('#tscv-auto-max-seasonal-p').fill('0');
  await page.locator('#tscv-auto-max-seasonal-q').fill('0');
  // The largest sum of the orders is asked only when every model is tried.
  await page.locator('#tscv-auto-stepwise').uncheck();
  await page.locator('#tscv-auto-max-order').fill('2');
  await page.locator('#tscv-auto-stepwise').check();
  await page.locator('#tscv-auto-max-d').fill('1');
  await page.locator('#tscv-auto-max-seasonal-d').fill('0');
  const previousModel = await results.locator('.tscv-stats dd').first().textContent();
  await run.click();
  await expect.poll(async () => {
    if (await page.locator('.error-banner').count()) return 'error';
    if (!(await results.count())) return 'running';
    const currentModel = await results.locator('.tscv-stats dd').first().textContent();
    return currentModel !== previousModel ? 'done' : 'waiting';
  }, { timeout:30000 }).toBe('done');
  await expect(results).toContainText('Automatic model selection');
  await expect(results).toContainText('ARIMA(');
  await expect(results.locator('tbody tr')).toHaveCount(4);
  await setUiLocale(page, 'ja');
  await expect(results).toContainText('自動モデル選択');
  await setUiLocale(page, 'en');
});


test('seasonal decomposition renders MSTL and STL components with Japanese localization', async ({ page }) => {
  await page.goto('/');
  await searchAnalyses(page, 'seasonal decomposition');
  await selectAnalysis(page, 'decomposition');
  await loadExample(page, 'decomposition-builtin');
  await expectVariable(page, 'decomp-value-variable', 'value');
  await expect(page.locator('#decomp-frequency')).toHaveValue('12');
  await expect(page.locator('#decomp-method')).toHaveValue('mstl');
  const run = page.getByRole('button', { name: /Run analysis/ });
  await expect(run).toBeEnabled();
  await run.click();
  await expect.poll(async () => (await page.locator('.decomp-results').count()) + (await page.locator('.error-banner').count()), { timeout:30000 }).toBeGreaterThan(0);
  const error = page.locator('.error-banner');
  if (await error.count()) throw new Error('MSTL decomposition failed: ' + (await error.textContent()));
  const results = page.locator('.decomp-results');
  await expect(results.locator('.decomp-plot-host svg [aria-label="line"]')).toHaveCount(4);
  await expect(results).toContainText('MSTL');
  await page.locator('#decomp-method').selectOption('stl');
  await page.locator('#decomp-s-pattern').selectOption('periodic');
  await run.click();
  await expect(results.locator('.decomp-plot-host svg [aria-label="line"]')).toHaveCount(5);
  await expect(results).toContainText('STL');
  await setUiLocale(page, 'ja');
  await expect(results).toContainText('季節分解の結果');
  await expect(results).toContainText('季節成分');
});


test('stationarity analysis displays non-seasonal and seasonal differencing recommendations', async ({ page }) => {
  await page.goto('/');
  await searchAnalyses(page, 'stationarity test');
  await selectAnalysis(page, 'stationarity');
  await loadExample(page, 'stationarity-builtin');
  await expectVariable(page, 'station-value-variable', 'value');
  await expect(page.locator('#station-frequency')).toHaveValue('12');
  await expect(page.locator('#station-d-test')).toHaveValue('kpss');
  const run = page.getByRole('button', { name: /Run analysis/ });
  await expect(run).toBeEnabled();
  await run.click();
  await expect.poll(async () => (await page.locator('.station-results').count()) + (await page.locator('.error-banner').count()), { timeout:30000 }).toBeGreaterThan(0);
  const error = page.locator('.error-banner');
  if (await error.count()) throw new Error('Stationarity analysis failed: ' + (await error.textContent()));
  const results = page.locator('.station-results');
  await expect(results).toBeVisible();
  await expect(results).toContainText('Suggested non-seasonal differencing');
  await expect(results).toContainText('Suggested seasonal differencing');
  await setUiLocale(page, 'ja');
  await expect(results).toContainText('差分次数の推奨');
  await expect(results).toContainText('非季節差分の推奨次数');
  await expect(results.getByRole('button', { name: 'd・Dを手動ARIMA設定に反映' })).toBeVisible();
  await setUiLocale(page, 'en');
  const recommendedD = (await results.locator('.station-stats dd').nth(0).textContent()).trim();
  const recommendedSeasonalD = (await results.locator('.station-stats dd').nth(1).textContent()).trim();
  await page.getByRole('button', { name: 'Apply d and D to manual ARIMA settings' }).click();
  await expect(page.locator('#arima-d')).toHaveValue(recommendedD);
  await expect(page.locator('#arima-seasonal-d')).toHaveValue(recommendedSeasonalD);
});


test('rolling-origin forecast comparison evaluates baseline methods and DM tests', async ({ page }) => {
  await page.goto('/');
  await selectAnalysis(page, 'forecast-comparison');
  await loadExample(page, 'forecast-comparison-builtin');
  await page.locator('.run-button').click();
  const results=page.locator('.forecast-comparison-results');
  await expect(results).toBeVisible({timeout:30000});
  await expect(results.locator('.forecast-accuracy-table tbody tr')).toHaveCount(30);
  await expect(results.locator('.forecast-future-table tbody tr').first()).toBeVisible();
  await expect(results).toContainText('Average');
  await expect(results).toContainText('Season removed, then smoothed');
  await expect(results).toContainText('DM statistic');
  await setUiLocale(page, 'ja');
  await expect(results).toContainText('ローリングオリジン予測精度');
  await expect(results).toContainText('予測モデルの比較');
  await setUiLocale(page, 'en');
});


test('spectral analysis renders periodogram, coherence, and cumulative spectrum', async ({ page }) => {
  test.setTimeout(60000);
  page.setDefaultTimeout(5000);
  console.log('spectral step 1: open');
  await page.goto('/');
  console.log('spectral step 2: expand group');
  await selectAnalysis(page, 'spectral-analysis');
  console.log('spectral step 3: selected analysis');
  console.log('spectral step 4: load example');
  await loadExample(page, 'spectrum-builtin');
  console.log('spectral step 5: run');
  await page.locator('.run-button').click();
  const results=page.locator('.spectrum-results');
  console.log('spectral step 6: results visible');
  await expect(results).toBeVisible({timeout:10000});
  await expect(results.locator('.spectrum-chart')).toHaveAttribute('data-rendered','true');
  await expect(results.locator('.spectrum-chart svg[role="img"]')).toBeVisible();
  console.log('spectral step 7: coherence');
  await expect(results.locator('.spectrum-pairs')).toBeVisible();
  console.log('spectral step 8: cumulative');
  await expect(results.locator('.spectrum-cumulative')).toBeVisible();
  await expect(results).toContainText('Signal A');
  await expect(results).toContainText('Signal B');
  console.log('spectral step 9: japanese');
  await setUiLocale(page, 'ja');
  await expect(results).toContainText('スペクトル解析');
  await expect(results).toContainText('卓越周波数');
  await setUiLocale(page, 'en');
});


test('Croston, SBA, and SBJ compare intermittent demand without fabricated intervals', async ({ page }) => {
  await page.goto('/');
  await selectAnalysis(page, 'forecast-comparison');
  await loadExample(page, 'forecast-comparison-croston');
  await expect(page.locator('#fc-croston-alpha')).toHaveValue('0.1');
  await page.locator('.run-button').click();
  const results=page.locator('.forecast-comparison-results');
  await expect(results).toBeVisible({timeout:30000});
  await expect(results.locator('.forecast-accuracy-table tbody tr')).toHaveCount(24);
  await expect(results).toContainText('Croston');
  await expect(results).toContainText('Croston, SBA correction');
  await expect(results).toContainText('Croston, SBJ correction');
  await expect(results).toContainText('point forecasts only');
  await expect(results.locator('.forecast-future-table')).toContainText('—');
  await setUiLocale(page, 'ja');
  await expect(results).toContainText('予測区間は出ません');
  await setUiLocale(page, 'en');
});


test('TSLM trend and seasonal regression joins rolling-origin comparison with prediction intervals', async ({ page }) => {
  await page.goto('/');
  await selectAnalysis(page, 'forecast-comparison');
  await loadExample(page, 'forecast-comparison-tslm');
  await expectVariable(page, 'fc-value-variable', 'value');
  await page.locator('.run-button').click();
  const results=page.locator('.forecast-comparison-results');
  await expect(results).toBeVisible({timeout:30000});
  await expect(results.locator('.forecast-accuracy-table tbody tr')).toHaveCount(18);
  const tslmRows=results.locator('.forecast-future-table tr[data-method="tslm"]');
  await expect(tslmRows).toHaveCount(6);
  await expect(tslmRows.first().locator('td').nth(2)).not.toHaveText('—');
  await expect(tslmRows.first().locator('td').nth(3)).not.toHaveText('—');
  await expect(results).toContainText('Linear regression on time');
  await setUiLocale(page, 'ja');
  await expect(results).toContainText('予測モデルの比較');
  await setUiLocale(page, 'en');
});


test('ETS joins rolling-origin comparison and preserves engine prediction intervals', async ({ page }) => {
  await page.goto('/');
  await selectAnalysis(page, 'forecast-comparison');
  await loadExample(page, 'forecast-comparison-ets');
  await expect(page.locator('#fc-ets-model')).toHaveValue('AAA');
  await page.locator('.run-button').click();
  const results=page.locator('.forecast-comparison-results');
  await expect(results).toBeVisible({timeout:30000});
  await expect(results.locator('.forecast-accuracy-table tbody tr')).toHaveCount(18);
  const etsRows=results.locator('.forecast-future-table tr[data-method="ets"]');
  await expect(etsRows).toHaveCount(6);
  await expect(etsRows.first().locator('td').nth(2)).not.toHaveText('—');
  await expect(etsRows.first().locator('td').nth(3)).not.toHaveText('—');
  await expect(results).toContainText('ETS(A,A,A)');
  await setUiLocale(page, 'ja');
  await expect(results).toContainText('予測モデルの比較');
  await setUiLocale(page, 'en');
});


test('fixed and automatic ARIMA join rolling-origin comparison with prediction intervals', async ({ page }) => {
  test.setTimeout(90000);
  await page.goto('/');
  await selectAnalysis(page, 'forecast-comparison');
  await loadExample(page, 'forecast-comparison-arima');
  await expect(page.locator('#fc-arima-p')).toHaveValue('1');
  await expect(page.locator('#fc-arima-nmodels')).toHaveValue('20');
  await page.locator('.run-button').click();
  const results=page.locator('.forecast-comparison-results');
  await expect(results).toBeVisible({timeout:150000});
  await expect(results.locator('.forecast-accuracy-table tbody tr')).toHaveCount(18);
  const arimaRows=results.locator('.forecast-future-table tr[data-method="arima"]');
  const autoRows=results.locator('.forecast-future-table tr[data-method="auto-arima"]');
  await expect(arimaRows).toHaveCount(6);
  await expect(autoRows).toHaveCount(6);
  await expect(arimaRows.first().locator('td').nth(2)).not.toHaveText('—');
  await expect(arimaRows.first().locator('td').nth(3)).not.toHaveText('—');
  await setUiLocale(page, 'ja');
  await expect(results).toContainText('予測モデルの比較');
  await setUiLocale(page, 'en');
});


test('fixed and automatic ARIMA use selected external regressors and future regressor values', async ({ page }) => {
  // This integration test performs repeated rolling-origin fixed and automatic ARIMA fits.
  // Keep the statistical workload intact while allowing slower shared CI runners to finish.
  test.setTimeout(180000);
  await page.goto('/');
  await selectAnalysis(page, 'forecast-comparison');
  await loadExample(page, 'forecast-comparison-arima-xreg');
  await expect(page.locator('input[type="checkbox"][value="marketing"]')).toBeChecked();
  await expect(page.locator('input[type="checkbox"][value="price"]')).toBeChecked();
  const futureXreg=page.locator('#fc-arima-future-xreg');
  await expect(futureXreg).toHaveValue(/\d+\.\d+,\s*\d+\.\d+/);
  const validFutureXreg=await futureXreg.inputValue();
  await futureXreg.fill(validFutureXreg.replace(/\r?\n/, '\n\n'));
  await page.locator('.run-button').click();
  await expect(page.locator('.error-banner')).toContainText('External regressors');
  await futureXreg.fill(validFutureXreg);
  await page.locator('.run-button').click();
  const results=page.locator('.forecast-comparison-results');
  try {
    await expect(results).toBeVisible({timeout:150000});
  } catch (failure) {
    console.log('ARIMA xreg comparison error banner:', (await page.locator('.error-banner').allTextContents()).join(' | '));
    throw failure;
  }
  await expect(results.locator('.forecast-accuracy-table tbody tr')).toHaveCount(18);
  await expect(results.locator('.forecast-future-table tbody tr')).toHaveCount(18);
  await setUiLocale(page, 'ja');
  await expect(page.locator('#fc-arima-future-xreg')).toBeVisible();
  await setUiLocale(page, 'en');
});


test('Research Notebook edits, duplicates, reorders, deletes, and restores blocks', async ({ page }) => {
  await page.goto('/');
  await selectAnalysis(page, 'groups');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  const notebook = page.locator('.notebook-inspector');
  await expect(notebook).toBeVisible();
  await expect(notebook.locator('.notebook-block')).toHaveCount(1);

  await page.locator('#method').selectOption('student');
  await page.locator('#ttest-alternative').selectOption('greater');
  await notebook.locator('.notebook-block-open').first().click();
  await expect(page.locator('#method')).toHaveValue('welch');
  await expect(page.locator('#ttest-alternative')).toHaveValue('two.sided');

  const title = page.locator('.results-card .notebook-editor input');
  const comment = await openNotes(page);
  await title.fill('Primary outcome — Welch test');
  await comment.fill('Pre-specified primary comparison. Interpret with the confidence interval.');
  await expect(notebook.locator('.notebook-block-open strong')).toContainText('Primary outcome');

  await page.locator('#method').selectOption('student');
  await page.locator('#ttest-alternative').selectOption('greater');
  await page.evaluate(() => window.__rStatsStudioTest.rerun());
  await expectNotebookLatest(notebook);
  await expect(notebook.locator('.notebook-block')).toHaveCount(1);
  await expect(title).toHaveValue('Primary outcome — Welch test');
  await expect(comment).toHaveValue('Pre-specified primary comparison. Interpret with the confidence interval.');
  await expect(page.locator('#method')).toHaveValue('welch');
  await expect(page.locator('#ttest-alternative')).toHaveValue('two.sided');

  // A data change is not recalculated by itself: the card warns, and its rerun uses the saved block options.
  await page.locator('#method').selectOption('student');
  await page.locator('#ttest-alternative').selectOption('greater');
  await selectAnalysis(page, 'data');
  await dataMenu(page, 'Add row');
  await notebook.locator('.notebook-block-open').first().click();
  await expect(page.locator('.card-status-band')).toHaveAttribute('data-state', 'stale');
  await page.locator('.card-status-band .card-status-rerun').click();
  await expectNotebookLatest(notebook);
  await expect(page.locator('#method')).toHaveValue('welch');
  await expect(page.locator('#ttest-alternative')).toHaveValue('two.sided');

  await notebook.locator('.notebook-block-actions button[aria-label="Duplicate"]').first().click();
  await expect(notebook.locator('.notebook-block')).toHaveCount(2);
  await expect(title).toHaveValue(/copy/);

  // Reorder with the handle: a drag, undone in one step, then Alt+↑ on the handle.
  await expect(notebook.locator('.notebook-block-actions button[aria-label="Move up"]')).toHaveCount(0);
  await dragHandle(page, notebook.locator('.notebook-drag-handle').nth(1), notebook.locator('.notebook-block').nth(0));
  await expect(notebook.locator('.notebook-block').first()).toContainText('copy');
  await pressUndo(page);
  await expect(notebook.locator('.notebook-block').first()).not.toContainText('copy');
  await notebook.locator('.notebook-drag-handle').nth(1).focus();
  await page.keyboard.press('Alt+ArrowUp');
  await expect(notebook.locator('.notebook-block').first()).toContainText('copy');

  await notebook.locator('.notebook-block.active .notebook-block-actions button[aria-label="Delete"]').click();
  await expect(notebook.locator('.notebook-block')).toHaveCount(1);
  await notebook.locator('.notebook-block-open').first().click();
  await expect(page.locator('.results-card .notebook-notes textarea')).toHaveValue(/Pre-specified primary comparison/);

  await saveInBrowser(page);
  await page.reload();
  await expect(page.locator('.notebook-inspector')).toBeVisible();
  await expect(page.locator('.notebook-block')).toHaveCount(1);
  await expect(page.locator('.notebook-block-open strong')).toContainText('Primary outcome');
  await expect(page.locator('.results-card .notebook-notes textarea')).toHaveValue(/Pre-specified primary comparison/);
});


test('dataset changes mark only dependent Notebook analyses, which wait for a rerun', async ({ page }) => {
  await page.goto('/');
  await selectAnalysis(page, 'data');
  await searchAnalyses(page, 'descriptive');
  await selectAnalysis(page, 'descriptives');
  await page.getByRole('button', { name: /Run analysis/ }).click();

  const notebook = page.locator('.notebook-inspector');
  await expect(notebook.locator('.notebook-block')).toHaveCount(1);
  await expect(notebook.locator('.notebook-stale')).toHaveCount(0);

  await selectAnalysis(page, 'data');
  await dataMenu(page, 'Add variable');
  await expect(page.locator('.analysis-worksheet-heading')).toContainText('8 Variables');

  await searchAnalyses(page, 'descriptive');
  await selectAnalysis(page, 'descriptives');
  await expect(notebook.locator('.notebook-stale')).toHaveCount(0);

  await selectAnalysis(page, 'data');
  await dataMenu(page, 'Add row');
  await expect(page.locator('.analysis-worksheet-heading')).toContainText('25 rows');

  await searchAnalyses(page, 'descriptive');
  await selectAnalysis(page, 'descriptives');
  // Nothing is recalculated by itself: the card says its result no longer matches the data.
  await expect(notebook.locator('.notebook-stale')).toHaveCount(1);
  await notebook.locator('.notebook-block-open').first().click();
  const band = page.locator('.card-status-band');
  await expect(band).toHaveAttribute('data-state', 'stale');
  await expect(band.locator('.card-status-rerun, .card-status-duplicate-run, .card-status-fix')).toHaveCount(3);
  await band.locator('.card-status-rerun').click();
  await expectNotebookLatest(notebook);
  await expect(notebook.locator('.notebook-stale')).toHaveCount(0);
  await expect(page.locator('.card-status-band')).toHaveCount(0);
  await expect(page.locator('.rstats-formatted-output')).toBeAttached();
});



test('importing a new dataset replaces the workspace atomically and audits the replacement', async ({ page }) => {
  await page.goto('/');
  await selectAnalysis(page, 'descriptives');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  const notebook = page.locator('.notebook-inspector');
  await expectNotebookLatest(notebook);
  await selectAnalysis(page, 'data');
  await saveInBrowser(page);
  const previous = await page.evaluate(() => window.__rStatsStudioTest.project());
  const previousId = previous.dataset?.id;

  await page.locator('.data-menu-file[data-kind="data"]').setInputFiles({
    name: 'replacement.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from('subject,arm,response\nS01,Control,4\nS02,Treatment,7\nS03,Control,5\n'),
  });
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText('3 rows');
  await expect(dialog).toContainText(/3 variables/i);
  await dialog.getByRole('button', { name: 'Import data' }).click();
  await expect(dialog).toBeHidden();

  await expect(page.locator('.analysis-worksheet-heading')).toContainText('3 rows');
  await selectAnalysis(page, 'descriptives');
  // Made from the replaced data: "other data" (docs/NOTEBOOK_DATA_CHANGES.ja.md ⑤).
  await expect(notebook.locator('.notebook-other')).toHaveCount(1);
  await selectAnalysis(page, 'data');
  await saveInBrowser(page);
  const current = await page.evaluate(() => window.__rStatsStudioTest.project());
  expect(current.dataset.id).not.toBe(previousId);
  expect(current.dataset.variables.map((variable) => variable.name)).toEqual(['subject', 'arm', 'response']);

  await dataMenu(page, 'Change history');
  await expect(page.locator('.dataset-audit-list')).toContainText('Import');
  await expect(page.locator('.dataset-audit-list')).toContainText('Dataset replaced');
  await expect(page.locator('.dataset-history-panel')).toContainText('Dataset replaced');
});

test('a row asked for before the worksheet is ready is added once it is', async ({ page }) => {
  // The file of the grid comes late.
  let held = 0;
  await page.route('**/assets/*.js', async (route) => {
    const response = await route.fetch();
    const body = await response.text();
    if (!route.request().url().includes('/index-') && /jss_worksheet|jexcel/.test(body)) {
      held += 1;
      await new Promise((resolve) => { setTimeout(resolve, 2500); });
    }
    await route.fulfill({ response, body });
  });
  await page.goto('/');
  await dataMenu(page, 'Add row');
  await dataMenu(page, 'Add row');
  await expect(page.locator('.worksheet-host tbody')).toHaveCount(0);
  await expect(page.locator('.analysis-worksheet-heading')).toContainText('26 rows');
  await expect(page.locator('.worksheet-host tbody tr')).toHaveCount(26);
  expect(held).toBe(1);
});

test('worksheet edits support bounded undo and redo', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.analysis-worksheet-heading')).toContainText('24 rows');
  await dataMenu(page, 'Add row');
  await expect(page.locator('.analysis-worksheet-heading')).toContainText('25 rows');
  await dataMenu(page, 'Change history');
  await expect(page.locator('.dataset-history-panel')).toContainText('Rows changed: 1');
  await expect(page.locator('.dataset-history-panel')).toContainText('Dataset change log');
  await expect(page.locator('.dataset-audit-list')).toContainText('Edit');
  await expect(page.locator('.dataset-audit-list')).toContainText('Row added');
  await dataMenu(page, 'Change history');

  await page.keyboard.press('Control+z');
  await expect(page.locator('.analysis-worksheet-heading')).toContainText('24 rows');
  await dataMenu(page, 'Change history');
  await expect(page.locator('.dataset-audit-list')).toContainText('Undo');
  await dataMenu(page, 'Change history');

  await page.keyboard.press('Control+Shift+z');
  await expect(page.locator('.analysis-worksheet-heading')).toContainText('25 rows');
});


test('fixed Notebook analyses ignore edits; unfixed, they wait for a rerun', async ({ page }) => {
  await page.goto('/');
  await searchAnalyses(page, 'descriptive');
  await selectAnalysis(page, 'descriptives');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  const notebook = page.locator('.notebook-inspector');
  await expect(notebook.locator('.notebook-block')).toHaveCount(1);
  await notebook.locator('.notebook-block-actions button[aria-label="Fix result"]').first().click();
  await expect(notebook.locator('.notebook-fixed')).toHaveCount(1);

  await selectAnalysis(page, 'data');
  await dataMenu(page, 'Add row');
  await searchAnalyses(page, 'descriptive');
  await selectAnalysis(page, 'descriptives');
  await expect(notebook.locator('.notebook-fixed')).toHaveCount(1);
  await expect(notebook.locator('.notebook-stale')).toHaveCount(0);

  await notebook.locator('.notebook-block-actions button[aria-label="Unfix"]').first().click();
  await expect(notebook.locator('.notebook-stale')).toHaveCount(1);
  await notebook.locator('.notebook-block-open').first().click();
  await page.locator('.card-status-band .card-status-rerun').click();
  await expectNotebookLatest(notebook);
});


test('versioned project export and import preserve the complete dataset and Notebook', async ({ page }) => {
  await page.goto('/');
  await searchAnalyses(page, 'descriptive');
  await selectAnalysis(page, 'descriptives');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  const notebook = page.locator('.notebook-inspector');
  await expect(notebook.locator('.notebook-block')).toHaveCount(1);

  await selectAnalysis(page, 'data');
  await dataMenu(page, 'Add row');
  await pressUndo(page);
  await expect(page.locator('.analysis-worksheet-heading')).toContainText('24 rows');

  const downloadPromise = page.waitForEvent('download');
  await workMenu(page, 'Export project (.yaml)');
  const download = await downloadPromise;
  const downloadPath = await download.path();
  const project = await readYaml(await readFile(downloadPath, 'utf8'));
  expect(project.format).toBe('rstats-studio-project');
  expect(project.schemaVersion).toBe(1);
  expect(project.dataset.rows).toHaveLength(24);
  expect(project.dataset.variables.length).toBeGreaterThan(0);
  expect(project.notebook).toHaveLength(1);
  expect(project.notebook[0].engineVersion).toBe('1.52.3');
  expect(project.notebook[0].inputSnapshot.schemaVersion).toBe(1);
  expect(project.notebook[0].inputSnapshot.dataset.rows).toHaveLength(24);
  expect(project.datasetHistory.redo).toHaveLength(1);
  expect(project.datasetAudit.map((entry) => entry.action)).toEqual(['edit', 'undo']);

  await selectAnalysis(page, 'data');
  await dataMenu(page, 'Add variable');
  await expect(page.locator('.analysis-worksheet-heading')).toContainText('8 Variables');

  await page.locator('input.work-menu-file').setInputFiles({ name: 'roundtrip.yaml', mimeType: 'application/yaml', buffer: await readFile(downloadPath) });
  // The added variable is saved nowhere: opening a file asks first.
  await page.getByRole('button', { name: 'Open', exact: true }).last().click();
  await expect(page.locator('.analysis-worksheet-heading')).toContainText('24 rows');
  await expect(page.locator('.analysis-worksheet-heading')).toContainText('7 Variables');
  await dataMenu(page, 'Change history');
  await expect(page.locator('.dataset-audit-list')).toContainText('Import project');
  await expect(page.locator('.dataset-audit-list')).toContainText('Edit');
  await dataMenu(page, 'Change history');
  await searchAnalyses(page, 'descriptive');
  await selectAnalysis(page, 'descriptives');
  await expect(notebook.locator('.notebook-block')).toHaveCount(1);
  await expect(notebook.locator('.notebook-block-open strong')).toContainText('Descriptives');
  await selectAnalysis(page, 'data');
  await pressRedo(page);
  await expect(page.locator('.analysis-worksheet-heading')).toContainText('25 rows');
});

test('legacy local project data is upgraded to the versioned schema on export', async ({ page }) => {
  await page.goto('/');
  const legacy = {
    id: 'legacy-dataset',
    name: 'Legacy',
    revision: 1,
    variables: [{ id: 'legacy-variable', name: 'value', type: 'number', role: 'continuous' }],
    rows: [{ value: 12 }, { value: 18 }],
    notebook: [],
  };
  await page.evaluate((value) => localStorage.setItem('rStatsStudioProject', JSON.stringify(value)), legacy);
  // At startup, the old save is moved into the saved works (and removed from localStorage), but not loaded automatically.
  await page.reload();
  await expect(page.locator('.analysis-worksheet-heading')).toContainText('24 rows');
  await expect.poll(() => page.evaluate(() => localStorage.getItem('rStatsStudioProject'))).toBeNull();

  // Only one saved work exists ("Previous save"), so Resume… opens it directly.
  await workMenu(page, 'Resume…');
  await expect(page.locator('.analysis-worksheet-heading')).toContainText('2 rows');

  const downloadPromise = page.waitForEvent('download');
  await workMenu(page, 'Export project (.yaml)');
  const download = await downloadPromise;
  const project = await readYaml(await readFile(await download.path(), 'utf8'));
  expect(project.schemaVersion).toBe(1);
  expect(project.dataset.rows.map((row) => row.__rowId)).toEqual(['legacy-row-1', 'legacy-row-2']);
});


test('invalid project import is atomic and leaves the current dataset unchanged', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.analysis-worksheet-heading')).toContainText('24 rows');
  await page.locator('input.work-menu-file').setInputFiles({
    name: 'future.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({
      format: 'rstats-studio-project',
      schemaVersion: 999,
      dataset: { variables: [], rows: [] },
      notebook: [],
    })),
  });
  await expect(page.locator('.analysis-worksheet-heading')).toContainText('24 rows');
  const stored = await page.evaluate(() => localStorage.getItem('rStatsStudioProject'));
  expect(stored).toBeNull();
});


test('unsupported future local project schema is preserved without replacing the workspace', async ({ page }) => {
  await page.goto('/');
  const future = JSON.stringify({
    format: 'rstats-studio-project',
    schemaVersion: 999,
    dataset: { variables: [], rows: [] },
    notebook: [],
  });
  await page.evaluate((value) => localStorage.setItem('rStatsStudioProject', value), future);
  await page.reload();
  await expect(page.locator('.analysis-worksheet-heading')).toContainText('24 rows');
  expect(await page.evaluate(() => localStorage.getItem('rStatsStudioProject'))).toBe(future);
});


test('fixed Notebook results retain their exact original input snapshot after worksheet edits', async ({ page }) => {
  await page.goto('/');
  await selectAnalysis(page, 'groups');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.result-figure-table').first()).toBeVisible({ timeout: 15000 });
  const notebook = page.locator('.notebook-inspector');
  await expect(notebook.locator('.notebook-block')).toHaveCount(1);
  await notebook.locator('.notebook-block-actions button[aria-label="Fix result"]').first().click();
  await expect(notebook.locator('.notebook-fixed')).toHaveCount(1);

  await selectAnalysis(page, 'data');
  await dataMenu(page, 'Add row');
  await expect(page.locator('.analysis-worksheet-heading')).toContainText('25 rows');

  await selectAnalysis(page, 'groups');
  await expect(notebook.locator('.notebook-fixed')).toHaveCount(1);
  await notebook.locator('.notebook-block-open').first().click();
  await page.locator('.result-export-button').click();
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('[data-export="save-result"]').click()]);
  const bundle = JSON.parse(await readFile(await download.path(), 'utf8'));
  expect(bundle.reproducibility.available).toBe(true);
  expect(bundle.analysis.fixed).toBe(true);
  expect(bundle.inputSnapshot.dataset.rows).toHaveLength(24);
  expect(bundle.inputSnapshot.dataset.rows.some((row) => row.__rowId === undefined)).toBe(false);
  expect(bundle.inputSnapshot.dataset.revision).toBe(bundle.analysis.inputRevision);
});


test('current-engine comparison creates a new block and leaves the saved result unchanged', async ({ page }) => {
  await page.goto('/');
  await selectAnalysis(page, 'groups');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.result-figure-table').first()).toBeVisible({ timeout: 15000 });

  const notebook = page.locator('.notebook-inspector');
  await expect(notebook.locator('.notebook-block')).toHaveCount(1);
  await notebook.locator('.notebook-block-actions button[aria-label="Fix result"]').first().click();
  await expect(notebook.locator('.notebook-fixed')).toHaveCount(1);
  const original = await page.evaluate(() => window.__rStatsStudioTest.project().notebook[0]);
  expect(original.inputSnapshot.schemaVersion).toBe(1);
  expect(original.fixed).toBe(true);

  await page.locator('.results-card .notebook-editor').getByRole('button', { name: 'Compare with current engine' }).click();
  await expect(notebook.locator('.notebook-block')).toHaveCount(2);
  await expect(page.locator('.results-card .analysis-comparison')).toBeVisible({ timeout: 15000 });
  await expect(page.locator('.results-card .analysis-comparison')).toContainText(/differences|no differences/i);

  const records = await page.evaluate(() => window.__rStatsStudioTest.project().notebook);
  const saved = records.find((record) => record.id === original.id);
  const comparison = records.find((record) => record.comparisonOf === original.id);
  expect(saved).toEqual(original);
  expect(comparison).toBeTruthy();
  expect(comparison.fixed).toBe(true);
  expect(comparison.inputSnapshot.dataset.rows).toEqual(original.inputSnapshot.dataset.rows);
  expect(comparison.comparison).toBeTruthy();
  expect(comparison.comparison.sourceEngineVersion).toBe(original.engineVersion);
  expect(comparison.comparison.currentEngineVersion).toBe(comparison.engineVersion);
  await expect(page.locator('.results-card .notebook-editor-actions').getByRole('button', { name: 'Unfix' })).toHaveCount(0);

  await page.locator('.results-card .analysis-comparison').getByRole('button', { name: 'Open source result' }).click();
  await expect(notebook.locator('.notebook-block.active .notebook-block-open strong')).toHaveText('Comparing separate groups');
  const afterNavigation = await page.evaluate(() => window.__rStatsStudioTest.project().notebook);
  expect(afterNavigation.find((record) => record.id === original.id)).toEqual(original);
});



test('ordinal logistic regression renders rStats.js category probability curves and replays', async ({ page }) => {
  await page.goto('/');
  await searchAnalyses(page, 'linear model');
  await selectAnalysis(page, 'regression');
  await page.locator('#regression-model-type').selectOption('ordinal');
  await chooseVariable(page, 'ordinal-response', 'severity');
  await chooseColumns(page, 'ordinal-predictors', ['age','score']);
  await page.locator('#ordinal-method').selectOption('logistic');
  await chooseVariable(page, 'ordinal-plot-variable', 'age');
  await page.locator('.more-options > summary').click();
  await page.locator('#ordinal-plot-n').fill('21');
  await page.locator('#ordinal-plot-from').fill('35');
  await page.locator('#ordinal-plot-to').fill('60');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  const panel = page.locator('.ordinal-regression-results');
  await expect(panel).toBeVisible({ timeout: 30000 });
  await expect(panel.locator('.multivariate-plot svg[viewBox]')).toBeVisible();
  await expect(page.locator('[data-table="coefficients"] tbody tr')).toHaveCount(2);
  const record = await page.evaluate(() => window.__rStatsStudioTest.project().notebook[0]);
  expect(record.options.regressionModelType).toBe('ordinal');
  expect(record.options.ordinalResponseVariable).toBe('severity');
  expect(record.options.ordinalMethod).toBe('logistic');
  expect(Number(record.options.ordinalPlotFrom)).toBe(35);
  expect(Number(record.options.ordinalPlotTo)).toBe(60);
  expect(record.result.kind).toBe('ordinal-regression');
  expect(record.result.fit.model.responseLevels.length).toBeGreaterThanOrEqual(3);
  expect(record.result.plotData.layers.curves.length).toBeGreaterThan(0);
  expect(Math.min(...record.result.plotData.layers.curves.map((row) => row.x))).toBe(35);
  expect(Math.max(...record.result.plotData.layers.curves.map((row) => row.x))).toBe(60);
  const original = record.result.plotData.layers.curves;
  await page.evaluate(() => window.__rStatsStudioTest.rerun());
  await expectNotebookLatest(page.locator('.notebook-inspector'));
  const replay = await page.evaluate(() => window.__rStatsStudioTest.project().notebook[0]);
  expect(replay.result.plotData.layers.curves).toEqual(original);
});

test('simple regression renders coefficient inference and fit statistics', async ({ page }) => {
  await page.goto('/');
  await searchAnalyses(page, 'linear model');
  await selectAnalysis(page, 'regression');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  const panel = page.locator('.results-card');
  const rows = page.locator('[data-table="coefficients"] tbody tr');
  await expect(page.locator('.result-figure-table')).toHaveCount(2, { timeout: 15000 });
  await expect(rows).toHaveCount(2);
  await expect(panel).toContainText('Residual standard error');
  await expect(panel).toContainText('Adjusted R²');
  await expect(panel).toContainText('95% CI');
  // The formula has the names of the columns.
  await expect(page.locator('.rstats-formatted-output')).toContainText('Score ~ Age');
  await expect(page.locator('.result-short-names')).toHaveCount(0);
  await expect(page.locator('#regression-confidence')).toHaveValue('0.95');
  await expect(page.locator('#regression-intercept')).toBeChecked();
  const record = await page.evaluate(() => window.__rStatsStudioTest.project().notebook[0]);
  expect(record.result.kind).toBe('regression');
  expect(record.result.values.coefTable.estimate).toHaveLength(2);
  expect(Number.isFinite(record.result.values.rSquared)).toBe(true);

  await page.locator('.more-options > summary').click();
  await page.locator('#regression-intercept').uncheck();
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(rows).toHaveCount(1, { timeout: 15000 });
  const noIntercept = await page.evaluate(() => window.__rStatsStudioTest.project().notebook[0]);
  expect(noIntercept.options.regressionIntercept).toBe(false);
  expect(noIntercept.result.values.intercept).toBe(false);

  await setUiLocale(page, 'ja');
  await expect(panel).toContainText('調整済み R²');
  await expect(panel).toContainText('残差標準誤差');

  await writeFormula(page, 'regression-formula', 'Score ~ Age + factor(Group)');
  // A formula written by hand decides the intercept itself.
  await expect(page.locator('#regression-intercept')).toHaveCount(0);
  await page.getByRole('button', { name: /解析を実行|Run analysis/ }).click();
  await expect(rows).toHaveCount(3, { timeout: 15000 });
  await expect(panel).toContainText('Age (years)');
  await expect(rows).toContainText(['切片', 'Age (years)', 'Treatment group: Treatment (基準: Control)']);
  await chooseVariable(page, 'regression-weights', 'followup');
  await page.locator('#regression-na-action').selectOption('exclude');
  // The reference is chosen beside the order, which stays.
  const badge = page.locator('.factor-order .is-movable');
  const category = (index) => page.locator('.factor-order .factor-order-item').nth(index);
  await badge.dragTo(category(1));
  await expect(badge).toHaveAccessibleName('基準: Treatment');
  await badge.press('ArrowUp');
  await expect(badge).toHaveAccessibleName('基準: Control');
  await expect(badge).toBeFocused();
  await category(1).click({ position: { x: 12, y: 12 }, delay: 700 });
  await expect(badge).toHaveAccessibleName('基準: Treatment');
  await page.getByRole('button', { name: /解析を実行|Run analysis/ }).click();
  await expect(rows).toContainText(['切片', 'Age (years)', 'Treatment group: Control (基準: Treatment)'], { timeout: 15000 });
  await badge.press('ArrowUp');
  await page.locator('#regression-contrast-group').selectOption('contr.sum');
  await page.locator('.factor-order [data-sortable-index]').nth(1).locator('button').first().press('Alt+ArrowUp');
  await expect(page.locator('.factor-order [data-sortable-index]').first()).toContainText('Treatment');
  await page.getByRole('button', { name: /解析を実行|Run analysis/ }).click();
  await expect(rows).toHaveCount(3, { timeout: 15000 });
  const formulaRecord = await page.evaluate(() => window.__rStatsStudioTest.project().notebook[0]);
  expect(formulaRecord.options.regressionFormula).toBe('Score ~ Age + factor(Group)');
  expect(formulaRecord.options.regressionWeights).toBe('followup');
  expect(formulaRecord.options.regressionNaAction).toBe('exclude');
  expect(formulaRecord.options.regressionContrasts.group).toBe('contr.sum');
  await expect(rows).toContainText(['切片', 'Age (years)', 'Treatment group: 対比 1']);
  // The order is that of the column; the analysis keeps only its reference.
  expect(formulaRecord.options.regressionLevels.group).toEqual({ base: 'Control' });
  expect(await page.evaluate(() => window.__rStatsStudioTest.project().dataset.variables.find(({ id }) => id === 'group').levels)).toEqual(['Treatment', 'Control']);
  expect(formulaRecord.result.formula).toBe('Score ~ Age + factor(Group)');
  expect(formulaRecord.result.values.weights).toHaveLength(24);

  // Back in the order of the data, no order of its own is kept (broken orders in older work: tests/regression-run.test.js).
  await page.locator('.factor-order [data-sortable-index]').nth(1).locator('button').first().press('Alt+ArrowUp');
  await page.getByRole('button', { name: /解析を実行|Run analysis/ }).click();
  await expect.poll(() => page.evaluate(() => window.__rStatsStudioTest.project().notebook[0].options.regressionLevels)).toEqual({});
});

test('ETS simulation captures an automatic seed and reproduces intervals on rerun', async ({ page }) => {
  await page.goto('/');
  await searchAnalyses(page, 'exponential smoothing');
  await selectAnalysis(page, 'ets');
  await loadExample(page, 'ets-builtin');
  await page.locator('.more-options > summary').click();
  // The list offers AAM only when the unstable models are allowed.
  await expect(page.locator('#ets-model option[value="AAM"]')).toHaveCount(0);
  await page.locator('#ets-restrict').uncheck();
  await page.locator('#ets-model').selectOption('AAM');
  await page.locator('#ets-npaths').fill('100');
  await expect(page.locator('#ets-seed')).toHaveValue('');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.rstats-formatted-output')).toContainText('ETS(A,A,M)', { timeout: 30000 });

  const notebook = page.locator('.notebook-inspector');
  const original = await page.evaluate(() => window.__rStatsStudioTest.project().notebook[0]);
  const seed = Number(original.options.etsSeed);
  expect(Number.isInteger(seed)).toBe(true);
  expect(seed).toBeGreaterThanOrEqual(0);
  expect(seed).toBeLessThanOrEqual(2147483647);
  expect(original.result.randomness).toEqual({
    seed,
    seedProvided: true,
    simulationUsed: true,
    generator: 'rStats.js',
  });
  const originalForecast = original.result.forecast;

  await page.evaluate(() => window.__rStatsStudioTest.rerun());
  await expect.poll(async () => {
    const records = await page.evaluate(() => window.__rStatsStudioTest.project().notebook);
    return records[0]?.updatedAt || null;
  }, { timeout: 30000 }).not.toBeNull();
  const rerun = await page.evaluate(() => window.__rStatsStudioTest.project().notebook[0]);
  expect(rerun.options.etsSeed).toBe(String(seed));
  expect(rerun.result.randomness.seed).toBe(seed);
  expect(rerun.result.forecast).toEqual(originalForecast);
});

test('PCA workflow uses rStats.js and stores its options in the Research Notebook', async ({ page }) => {
  await page.goto('/');
  await searchAnalyses(page, 'principal component analysis');
  await selectAnalysis(page, 'multivariate');
  await expect(page.locator('#multivariate-method')).toHaveValue('pca');
  await page.locator('#multivariate-scale').check();
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.rstats-formatted-output')).toContainText('Principal component analysis', { timeout: 30000 });
  await expect(page.locator('.multivariate-plot-panel .multivariate-plot:not(.multivariate-silhouette-plot) svg[class^="plot-"]')).toBeVisible();
  const record = await page.evaluate(() => window.__rStatsStudioTest.project().notebook[0]);
  expect(record.section).toBe('multivariate');
  expect(record.options.multivariateMethod).toBe('pca');
  expect(record.options.multivariateScale).toBe(true);
  expect(record.result.kind).toBe('multivariate-pca');
  expect(record.result.plotData.layers.observations.length).toBeGreaterThan(1);

  await page.evaluate(() => window.__rStatsStudioTest.rerun());
  await expect.poll(async () => {
    const records = await page.evaluate(() => window.__rStatsStudioTest.project().notebook);
    return records[0]?.updatedAt || null;
  }, { timeout: 30000 }).not.toBeNull();
  const rerun = await page.evaluate(() => window.__rStatsStudioTest.project().notebook[0]);
  expect(rerun.options.multivariateMethod).toBe('pca');
  expect(rerun.options.multivariateScale).toBe(true);
  expect(rerun.result.plotData.layers.observations).toEqual(record.result.plotData.layers.observations);
});

test('hierarchical clustering exposes rStats.js linkage and distance options and plots a dendrogram', async ({ page }) => {
  await page.goto('/');
  await searchAnalyses(page, 'hierarchical clustering');
  await selectAnalysis(page, 'multivariate');
  await page.locator('#multivariate-method').selectOption('cluster');
  await page.locator('#multivariate-distance').selectOption('manhattan');
  await page.locator('#multivariate-linkage').selectOption('average');
  await page.locator('#multivariate-clusters').fill('3');
  await chooseVariable(page, 'multivariate-label-variable', 'group');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.rstats-formatted-output')).toContainText('Hierarchical clustering', { timeout: 30000 });
  await expect(page.locator('.multivariate-plot svg').first()).toBeVisible();
  await expect(page.locator('.multivariate-silhouette-plot svg')).toBeVisible();
  await expect(page.locator('[data-table="members"] tbody tr')).toHaveCount(24);
  const record = await page.evaluate(() => window.__rStatsStudioTest.project().notebook[0]);
  expect(record.options.multivariateMethod).toBe('cluster');
  expect(record.options.multivariateDistance).toBe('manhattan');
  expect(record.options.multivariateLinkage).toBe('average');
  expect(record.options.multivariateSilhouette).toBe(true);
  expect(record.result.kind).toBe('multivariate-cluster');
  expect(Number.isFinite(record.result.silhouette.avgWidth)).toBe(true);
});

test('k-means exposes engine options, saves its random seed, and reproduces the cluster scatter plot', async ({ page }) => {
  await page.goto('/');
  await searchAnalyses(page, 'k-means');
  await selectAnalysis(page, 'multivariate');
  await page.locator('#multivariate-method').selectOption('kmeans');
  await page.locator('#multivariate-kmeans-centers').fill('3');
  await page.locator('.more-options > summary').first().click();
  await page.locator('#multivariate-kmeans-algorithm').selectOption('Lloyd');
  await page.locator('#multivariate-kmeans-iter').fill('50');
  await page.locator('#multivariate-kmeans-nstart').fill('3');
  await page.locator('#multivariate-seed').fill('');
  await chooseVariable(page, 'multivariate-kmeans-x', 'age');
  await chooseVariable(page, 'multivariate-kmeans-y', 'score');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.rstats-formatted-output')).toContainText('K-means clustering', { timeout: 30000 });
  await expect(page.locator('.multivariate-plot-panel .multivariate-plot:not(.multivariate-silhouette-plot) svg[class^="plot-"]')).toBeVisible();
  await expect(page.locator('.multivariate-silhouette-plot svg')).toBeVisible();
  await expect(page.locator('.multivariate-cluster-table tbody tr')).toHaveCount(24);
  const record = await page.evaluate(() => window.__rStatsStudioTest.project().notebook[0]);
  const seed = Number(record.options.multivariateSeed);
  expect(record.section).toBe('multivariate');
  expect(record.options.multivariateMethod).toBe('kmeans');
  expect(record.options.multivariateKmeansCenters).toBe(3);
  expect(record.options.multivariateKmeansAlgorithm).toBe('Lloyd');
  expect(Number.isInteger(seed)).toBe(true);
  expect(record.result.randomness.seed).toBe(seed);
  expect(record.result.plotData.layers.observations).toHaveLength(24);
  expect(record.result.plotData.layers.centers).toHaveLength(3);

  await page.evaluate(() => window.__rStatsStudioTest.rerun());
  await expect.poll(async () => {
    const records = await page.evaluate(() => window.__rStatsStudioTest.project().notebook);
    return records[0]?.updatedAt || null;
  }, { timeout: 30000 }).not.toBeNull();
  const replay = await page.evaluate(() => window.__rStatsStudioTest.project().notebook[0]);
  expect(replay.options.multivariateSeed).toBe(String(seed));
  expect(replay.result.fit.cluster).toEqual(record.result.fit.cluster);
  expect(replay.result.fit.centers.values).toEqual(record.result.fit.centers.values);
});



test('classical MDS exposes distance and scaling options and replays its coordinates', async ({ page }) => {
  await page.goto('/');
  await searchAnalyses(page, 'multidimensional scaling');
  await selectAnalysis(page, 'multivariate');
  await page.locator('#multivariate-method').selectOption('mds');
  await page.locator('#multivariate-mds-distance').selectOption('manhattan');
  await page.locator('#multivariate-mds-dimensions').fill('2');
  await chooseVariable(page, 'multivariate-label-variable', 'subject');
  await page.locator('.more-options > summary').first().click();
  await page.locator('#multivariate-mds-add').check();
  await page.locator('#multivariate-mds-xret').check();
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.rstats-formatted-output')).toContainText('Classical multidimensional scaling', { timeout: 30000 });
  const panel = page.locator('.multidimensional-scaling-results');
  await expect(panel).toBeVisible();
  await expect(panel.locator('.multivariate-plot svg[class^="plot-"]')).toBeVisible();
  const record = await page.evaluate(() => window.__rStatsStudioTest.project().notebook[0]);
  expect(record.options.multivariateMethod).toBe('mds');
  expect(record.options.multivariateMdsDistance).toBe('manhattan');
  expect(record.options.multivariateMdsDimensions).toBe(2);
  expect(record.options.multivariateMdsAdd).toBe(true);
  expect(record.options.multivariateMdsXRet).toBe(true);
  expect(record.result.kind).toBe('multivariate-mds');
  expect(record.result.fit.points.values.length).toBe(record.result.nObs);
  const original = record.result.fit.points.values;
  await page.evaluate(() => window.__rStatsStudioTest.rerun());
  await expectNotebookLatest(page.locator('.notebook-inspector'));
  const replay = await page.evaluate(() => window.__rStatsStudioTest.project().notebook[0]);
  expect(replay.result.fit.points.values).toEqual(original);
});

test('correspondence analysis builds a contingency table, renders row/column maps and replays from Notebook', async ({ page }) => {
  await page.goto('/');
  await searchAnalyses(page, 'correspondence analysis');
  await selectAnalysis(page, 'multivariate');
  await page.locator('#multivariate-method').selectOption('ca');
  await chooseVariable(page, 'multivariate-ca-rows', 'group');
  await chooseVariable(page, 'multivariate-ca-columns', 'event');
  await page.locator('#multivariate-ca-dimensions').fill('1');
  await page.locator('#multivariate-ca-coordinate-type').selectOption('symmetric');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.rstats-formatted-output')).toContainText('Correspondence analysis', { timeout: 30000 });
  const panel = page.locator('.correspondence-analysis-results');
  await expect(panel).toBeVisible();
  await expect(panel.locator('.multivariate-plot svg[class^="plot-"]')).toHaveCount(2);
  const record = await page.evaluate(() => window.__rStatsStudioTest.project().notebook[0]);
  expect(record.options.multivariateMethod).toBe('ca');
  expect(record.options.multivariateCaRows).toBe('group');
  expect(record.options.multivariateCaColumns).toBe('event');
  expect(record.options.multivariateCaDimensions).toBe(1);
  expect(record.result.kind).toBe('multivariate-ca');
  expect(record.result.coordinates.rows.values.length).toBe(2);
  expect(record.result.coordinates.columns.values.length).toBe(2);
  const originalCoordinates = record.result.coordinates;
  await page.evaluate(() => window.__rStatsStudioTest.rerun());
  await expectNotebookLatest(page.locator('.notebook-inspector'));
  const replay = await page.evaluate(() => window.__rStatsStudioTest.project().notebook[0]);
  expect(replay.result.coordinates.rows.values).toEqual(originalCoordinates.rows.values);
  expect(replay.result.coordinates.columns.values).toEqual(originalCoordinates.columns.values);
});

test('LDA exposes class and predictor controls, renders discriminant scores and persists engine options', async ({ page }) => {
  await page.goto('/');
  await searchAnalyses(page, 'linear discriminant analysis');
  await selectAnalysis(page, 'multivariate');
  await page.locator('#multivariate-method').selectOption('lda');
  await chooseVariable(page, 'multivariate-lda-grouping', 'group');
  await page.locator('.more-options > summary').first().click();
  await page.locator('#multivariate-lda-na').selectOption('omit');
  await page.locator('#multivariate-lda-cv').check();
  await page.locator('#multivariate-lda-newdata').fill('30, 50\n35, 55');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.rstats-formatted-output')).toContainText('Linear discriminant analysis (LDA)', { timeout: 30000 });
  await expect(page.locator('.multivariate-lda-results')).toBeVisible();
  await expect(page.locator('.multivariate-lda-results .multivariate-plot svg[class^="plot-"]')).toBeVisible();
  await expect(page.locator('.multivariate-lda-results').getByText('Posterior probabilities')).toBeVisible();
  await expect(page.locator('.multivariate-lda-results').getByText('Predictions for new observations')).toBeVisible();
  const record = await page.evaluate(() => window.__rStatsStudioTest.project().notebook[0]);
  expect(record.options.multivariateMethod).toBe('lda');
  expect(record.options.multivariateLdaGrouping).toBe('group');
  expect(record.options.multivariateLdaPredictors).toEqual(expect.arrayContaining(['age', 'score']));
  expect(record.options.multivariateLdaCV).toBe(true);
  expect(record.options.multivariateLdaNewdata).toBe('30, 50\n35, 55');
  expect(record.result.externalPrediction.class.length).toBe(2);
  expect(record.result.kind).toBe('multivariate-lda');
  expect(record.result.cv.class.length).toBe(record.result.nObs);
  const originalScores = record.result.prediction.x.values;
  const originalExternalPredictions = record.result.externalPrediction.class;

  await page.evaluate(() => window.__rStatsStudioTest.rerun());
  await expectNotebookLatest(page.locator('.notebook-inspector'));
  const replay = await page.evaluate(() => window.__rStatsStudioTest.project().notebook[0]);
  expect(replay.result.kind).toBe('multivariate-lda');
  expect(replay.result.prediction.x.values).toEqual(originalScores);
  expect(replay.result.cv.class).toEqual(record.result.cv.class);
  expect(replay.result.externalPrediction.class).toEqual(originalExternalPredictions);
});

test('MANOVA exposes response and predictor variables and renders all four engine test tables', async ({ page }) => {
  await page.goto('/');
  await searchAnalyses(page, 'MANOVA');
  await selectAnalysis(page, 'multivariate');
  await page.locator('#multivariate-method').selectOption('manova');
  await chooseColumns(page, 'multivariate-responses', ['age', 'score']);
  await chooseColumns(page, 'multivariate-predictors', ['group']);
  await page.locator('.more-options > summary').first().click();
  await page.locator('#multivariate-manova-na').selectOption('omit');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.rstats-formatted-output')).toContainText('Multivariate analysis of variance (MANOVA)', { timeout: 30000 });
  await expect(page.locator('.manova-results')).toBeVisible();
  await expect(page.locator('[data-table="manova"] tbody tr').nth(0)).toContainText('Pillai');
  await expect(page.locator('[data-table="manova"] tbody tr').nth(1)).toContainText('Wilks');
  await expect(page.locator('[data-table="manova"] tbody tr').nth(2)).toContainText('Hotelling-Lawley');
  await expect(page.locator('[data-table="manova"] tbody tr').nth(3)).toContainText('Roy');
  const record = await page.evaluate(() => window.__rStatsStudioTest.project().notebook[0]);
  expect(record.options.multivariateMethod).toBe('manova');
  expect(record.options.multivariateResponses).toEqual(expect.arrayContaining(['age', 'score']));
  expect(record.options.multivariatePredictors).toContain('group');
  expect(record.result.kind).toBe('multivariate-manova');
  expect(record.result.summary.Pillai).toBeTruthy();
  expect(record.result.summary.Wilks).toBeTruthy();
  const originalSummary = record.result.summary;

  // Reload from persisted Notebook state and replay the exact MANOVA input snapshot/options.
  await saveInBrowser(page);
  await page.reload();
  const notebook = page.locator('.notebook-inspector');
  await expect(notebook.locator('.notebook-block')).toHaveCount(1);
  await notebook.locator('.notebook-block-open').first().click();
  await page.evaluate(() => window.__rStatsStudioTest.rerun());
  await expectNotebookLatest(notebook);

  const replay = await page.evaluate(() => window.__rStatsStudioTest.project().notebook[0]);
  expect(replay.options.multivariateMethod).toBe('manova');
  expect(replay.options.multivariateResponses).toEqual(expect.arrayContaining(['age', 'score']));
  expect(replay.options.multivariatePredictors).toContain('group');
  expect(replay.result.kind).toBe('multivariate-manova');
  for (const testName of ['Pillai', 'Wilks', 'Hotelling-Lawley', 'Roy']) {
    expect(replay.result.summary[testName].rows).toEqual(originalSummary[testName].rows);
    expect(replay.result.summary[testName].cols).toEqual(originalSummary[testName].cols);
    expect(replay.result.summary[testName].values).toEqual(originalSummary[testName].values);
  }
});


test('dataset audit supports metadata search, action filtering and JSON export', async ({ page }) => {
  await page.goto('/');
  await dataMenu(page, 'Add row');
  await dataMenu(page, 'Change history');

  const auditList = page.locator('.dataset-audit-list');
  const search = page.getByRole('searchbox', { name: 'Search' });
  const action = page.getByLabel('Action');
  await expect(auditList).toContainText('Row added');
  await search.fill('row-added');
  await expect(auditList).toContainText('Row added');
  await action.selectOption('edit');
  await expect(auditList).toContainText('Row added');
  await expect(auditList).not.toContainText('Undo');

  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export JSON' }).click();
  const download = await downloadPromise;
  const payload = JSON.parse(await readFile(await download.path(), 'utf8'));
  expect(payload.format).toBe('rStats-Studio-dataset-audit');
  expect(payload.retentionLimit).toBe(5000);
  expect(payload.legacyEntriesMayContainCellValues).toBe(false);
  expect(payload.entries).toHaveLength(1);
  expect(payload.entries[0].schemaVersion).toBe(2);
  expect(payload.entries[0].action).toBe('edit');
  expect(payload.entries[0].changes.some((change) => change.type === 'row-added')).toBe(true);
});


test('reload keeps interrupted notebook work waiting for a rerun, and records a failed rerun', async ({ page }) => {
  await page.goto('/');
  const projectDownloadPromise = page.waitForEvent('download');
  await workMenu(page, 'Export project (.yaml)');
  const projectDownload = await projectDownloadPromise;
  const project = await readYaml(await readFile(await projectDownload.path(), 'utf8'));
  project.dataset.id = project.dataset.id || 'e2e-recovery-dataset';
  project.dataset.revision = project.dataset.revision || 1;
  // This recovery scenario intentionally exercises an older schema-v1 file without the additive manifest/checksum.
  delete project.manifest;
  delete project.integrity;
  const numeric = project.dataset.variables.find((variable) => ['number', 'integer'].includes(variable.type));
  const common = {
    section: 'descriptives',
    label: 'Descriptive statistics',
    title: 'Reload recovery test',
    comment: '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    revision: project.dataset.revision,
    inputRevision: project.dataset.revision,
    resultRevision: project.dataset.revision,
    datasetId: project.dataset.id,
    dependencies: {
      datasetId: project.dataset.id,
      columnIds: [numeric.id],
      metadataColumnIds: [numeric.id],
      rowSetSensitive: true,
      rowOrderSensitive: false,
      schemaSensitive: false,
      datasetWide: false,
      dependencyVersion: 2,
    },
    inputSnapshot: null,
    status: 'running',
    statusBeforeRun: 'stale',
    fixed: false,
    fixedAtRevision: null,
    staleRevision: project.dataset.revision,
    errorMessage: null,
    result: null,
  };
  const blocks = [
    { ...common, id: 'e2e-recover-valid', options: { analysisVariable: numeric.id } },
    { ...common, id: 'e2e-recover-invalid', options: { analysisVariable: 'missing-variable-id' } },
  ];
  project.notebook = blocks;
  const seeded = { goodId: blocks[0].id, badId: blocks[1].id };

  // Open the seeded project as this tab's work (a file load, not yet saved in this browser), then
  // save it, so that reloading this tab reopens it and recovery runs on it.
  await page.locator('input.work-menu-file').setInputFiles({
    name: 'recovery.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(project)),
  });
  await saveInBrowser(page);

  await page.reload();
  // Interrupted runs are not restarted by themselves: both cards wait, stale, for the user.
  await page.waitForFunction(({ goodId, badId }) => {
    const records = window.__rStatsStudioTest.project().notebook;
    return records.find((record) => record.id === goodId)?.status === 'stale' && records.find((record) => record.id === badId)?.status === 'stale';
  }, seeded, { timeout: 30000 });
  const notebook = page.locator('.notebook-inspector');
  for (const index of [0, 1]) {
    await notebook.locator('.notebook-block-open').nth(index).click();
    await page.locator('.card-status-band .card-status-rerun').click();
  }
  await page.waitForFunction(({ goodId, badId }) => {
    const records = window.__rStatsStudioTest.project().notebook;
    return records.find((record) => record.id === goodId)?.status === 'latest' && records.find((record) => record.id === badId)?.status === 'error';
  }, seeded, { timeout: 30000 });

  const recovered = await page.evaluate(() => window.__rStatsStudioTest.project().notebook);
  const good = recovered.find((record) => record.id === seeded.goodId);
  const bad = recovered.find((record) => record.id === seeded.badId);
  expect(good.result).toBeTruthy();
  expect(good.resultRevision).toBe(good.inputRevision);
  expect(bad.errorMessage).toBeTruthy();
});


test('binary meta-analysis renders rStats.js L’Abbé plot data', async ({ page }) => {
  await page.goto('/');
  await searchAnalyses(page, 'meta-analysis');
  await selectAnalysis(page, 'meta');
  await page.locator('#meta-input-mode').selectOption('binary');
  await loadExample(page, 'meta-binary-builtin');
  await expect(page.locator('#meta-input-mode')).toHaveValue('binary');
  await page.locator('.more-options > summary').click();
  await page.locator('#meta-binary-flip').check();
  await page.locator('#meta-binary-plim').fill('1');
  await page.locator('#meta-binary-plim-1').fill('4');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  const labbe = page.locator('.labbe-plot-results');
  await expect(labbe).toBeVisible({ timeout: 15000 });
  await expect(labbe.locator('.labbe-plot-chart svg')).toHaveAttribute('role', 'img');
  await expect(labbe.locator('.labbe-table tbody tr')).toHaveCount(8);
  await expect(labbe).toContainText('OR');
});


test('linear regression: several predictors and categories by choosing columns, without a formula', async ({ page }) => {
  await page.goto('/');
  await searchAnalyses(page, 'linear model');
  await selectAnalysis(page, 'regression');
  const settings = () => page.evaluate(() => window.__rStatsStudioTest.project().notebook[0].options);
  const run = () => page.getByRole('button', { name: /Run analysis/ }).click();
  const rows = page.locator('[data-table="coefficients"] tbody tr');
  await chooseColumns(page, 'predictor-variable', ['age', 'group']);
  await expect(page.locator('#regression-formula-content')).toContainText('Outcome score is explained by Treatment group, Age (years).');
  await run();
  await expect(rows).toHaveCount(3, { timeout: 15000 });
  expect(await settings()).toMatchObject({ predictorVariable: 'age', regressionFormula: 'Score ~ factor(Group) + Age' });
  // Categories only: no number is needed beside them.
  await chooseColumns(page, 'predictor-variable', ['group']);
  await run();
  await expect(rows).toHaveCount(2, { timeout: 15000 });
  // One number again: the settings are as they always were.
  await chooseColumns(page, 'predictor-variable', ['age']);
  await run();
  await expect(rows.nth(1)).toContainText('Age', { timeout: 15000 });
  expect(await settings()).toMatchObject({ predictorVariable: 'age', regressionFormula: '' });
});

test('linear regression exposes EMM tables, intervals, interaction plot, and replay options', async ({ page }) => {
  await page.goto('/');
  await searchAnalyses(page, 'linear model');
  await selectAnalysis(page, 'regression');
  await writeFormula(page, 'regression-formula', 'Score ~ Age + Group');
  await page.locator('#regression-emm-enabled').check();
  await chooseColumns(page, 'regression-emm-variables', ['group']);
  await page.locator('.more-options > summary').click();
  await page.locator('#regression-emm-comparisons').check();
  // The means at an age of 45; the old field for settings written by hand is for cards that have some.
  await expect(page.locator('#regression-emm-advanced-options')).toHaveCount(0);
  await page.locator('#regression-emm-at-age').fill('45');
  await page.getByRole('button', { name:/Run analysis/ }).click();

  const emm = page.locator('.emm-results');
  await expect(emm).toBeVisible({ timeout:30000 });
  await expect(emm.locator('.emm-summary-table tbody tr')).toHaveCount(2);
  await expect(emm.locator('.emm-summary-table th')).toHaveText(['Group', 'Estimated mean', 'SE', 'df', 'Lower CI', 'Upper CI']);
  await expect(emm.locator('.emm-means-chart svg')).toHaveAttribute('role','img');
  await expect(emm.locator('.emm-interaction-chart svg')).toHaveAttribute('role','img');

  const record = await page.evaluate(() => window.__rStatsStudioTest.project().notebook[0]);
  expect(record.options.regressionEmmEnabled).toBe(true);
  expect(record.options.regressionEmmVariables).toEqual(['group']);
  expect(JSON.parse(record.options.regressionEmmAt)).toEqual({ Age: '45' });
  expect(record.result.emm.plotData.layers.means).toHaveLength(2);
  expect(record.result.emm.interactionData.layers.lines).toHaveLength(2);
  const originalMeans = record.result.emm.plotData.layers.means;
  await page.evaluate(() => window.__rStatsStudioTest.rerun());
  await expectNotebookLatest(page.locator('.notebook-inspector'));
  const replay = await page.evaluate(() => window.__rStatsStudioTest.project().notebook[0]);
  expect(replay.options.regressionEmmEnabled).toBe(true);
  expect(replay.options.regressionEmmVariables).toEqual(['group']);
  expect(JSON.parse(replay.options.regressionEmmAt)).toEqual({ Age: '45' });
  expect(replay.result.emm.plotData.layers.means).toEqual(originalMeans);
  // Averaged over a factor of an interaction: the warning stands with the means.
  const caution = emm.locator('.result-note');
  await expect(caution).toHaveCount(0);
  await writeFormula(page, 'regression-formula', 'Score ~ Group * Severity');
  await page.getByRole('button', { name:/Run analysis/ }).click();
  await expect(caution).toContainText('These results average over a factor that is part of an interaction.', { timeout:15000 });
});

test('supported statistical binary formats import real survey fixtures with source metadata', async ({ page }) => {
  const fixtures = [
    ['survey.sav', 'SPSS data'],
    ['survey.zsav', 'SPSS data'],
    ['survey.por', 'SPSS portable'],
    ['survey.dta', 'Stata data'],
    ['survey.sas7bdat', 'SAS data'],
    ['survey.xpt', 'SAS transport'],
  ];

  for (const [filename, format] of fixtures) {
    await page.goto('/');
    const bytes = await readFile(new URL(`../tests/fixtures/reader/${filename}`, import.meta.url));
    await page.locator('.data-menu-file[data-kind="data"]').setInputFiles({
      name: filename,
      mimeType: 'application/octet-stream',
      buffer: bytes,
    });

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText('12 rows');
    await expect(dialog).toContainText(/6 variables/i);
    await expect(dialog).toContainText('Respondent');
    await dialog.getByRole('button', { name: 'Import data' }).click();
    await expect(dialog).toBeHidden();

    await saveInBrowser(page);
    const project = await page.evaluate(() => window.__rStatsStudioTest.project());
    expect(project.dataset.importMetadata.sourceFormat, filename).toBe(format);
    expect(project.dataset.rows).toHaveLength(12);
    expect(project.dataset.variables.map((variable) => variable.sourceName || variable.name), filename)
      .toEqual(['id', 'group', 'sex', 'age', 'score', 'visit']);
    if (!['survey.sas7bdat', 'survey.xpt'].includes(filename)) {
      expect(project.dataset.variables.find((variable) => variable.name === 'sex')?.source?.valueLabels?.length, filename)
        .toBeGreaterThan(0);
    }
    expect(project.dataset.rows[0].visit, filename).toBe('2026-04-01');
    const ageVariable = project.dataset.variables.find((variable) => variable.name === 'age');
    if (['survey.sav', 'survey.zsav', 'survey.por'].includes(filename)) {
      expect(project.dataset.rows[3].age, filename).toBeNull();
      expect(project.dataset.rows[3].__importMeta?.[ageVariable.id], filename)
        .toMatchObject({ userMissing: true, userMissingValue: 99 });
    }
    if (filename === 'survey.dta') {
      expect(project.dataset.rows[3].age, filename).toBeNull();
      expect(project.dataset.rows[3].__importMeta?.[ageVariable.id], filename)
        .toMatchObject({ missingTag: 'a' });
      expect(ageVariable.source.originalMissingTags[3]).toBe('a');
    }
  }
});

test('SPSS user-missing option retains the source code and provenance', async ({ page }) => {
  await page.goto('/');
  const bytes = await readFile(new URL('../tests/fixtures/reader/survey.sav', import.meta.url));
  await page.locator('.data-menu-file[data-kind="data"]').setInputFiles({
    name: 'survey.sav',
    mimeType: 'application/octet-stream',
    buffer: bytes,
  });
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await dialog.locator('.import-settings > summary').click();
  await dialog.locator('.import-advanced > summary').click();
  const userNa = dialog.locator('.import-reader-checkbox input');
  await expect(userNa).not.toBeChecked();
  await userNa.check();
  await expect(page.locator('#import-options-json')).toHaveValue(/"userNa": true/);
  await dialog.getByRole('button', { name: 'Apply settings and refresh preview' }).click();
  await expect(dialog).toContainText('99');
  await dialog.getByRole('button', { name: 'Import data' }).click();
  await expect(dialog).toBeHidden();

  await saveInBrowser(page);
  const project = await page.evaluate(() => window.__rStatsStudioTest.project());
  const ageVariable = project.dataset.variables.find((variable) => variable.name === 'age');
  expect(project.dataset.rows[3].age).toBe(99);
  expect(project.dataset.rows[3].__importMeta?.[ageVariable.id])
    .toMatchObject({ userMissing: true, userMissingValue: 99 });
  expect(project.dataset.importMetadata.options.statistical.userNa).toBe(true);
  // The kept code is still treated as missing in analyses through the variable's missing codes.
  expect(ageVariable.missingCodes).toContain('99');
});


// The saved works (without their contents), as in e2e/work-session.spec.js.
const savedWorkMetas = (page) => page.evaluate(() => new Promise((resolve, reject) => {
  const open = indexedDB.open('rStatsStudio');
  open.onsuccess = () => {
    const request = open.result.transaction('works').objectStore('works').getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  };
  open.onerror = () => reject(open.error);
}));

test('local project save reports storage quota failures without overwriting the saved project', async ({ page }) => {
  await page.goto('/');
  await saveInBrowser(page);
  const original = await savedWorkMetas(page);
  expect(original).toHaveLength(1);
  expect(original[0].rows).toBe(24);

  await dataMenu(page, 'Add row');
  await page.evaluate(() => {
    IDBObjectStore.prototype.put = function put() { throw new DOMException('Quota exceeded', 'QuotaExceededError'); };
  });
  await workMenu(page, 'Save in this browser');
  const toast = page.locator('.app-toast[data-tone="error"]');
  await expect(toast).toContainText('too large to save in this browser');
  await expect(page.locator('.work-menu-status')).toContainText('Unsaved changes');

  // The earlier save (24 rows) remains; the failed save of the added row did not overwrite it.
  const afterFailure = await savedWorkMetas(page);
  expect(afterFailure).toHaveLength(1);
  expect(afterFailure[0].rows).toBe(24);
  expect(afterFailure[0].savedAt).toBe(original[0].savedAt);
});


test('files are read without any other server', async ({ page, context, baseURL }) => {
  const elsewhere = [];
  const own = new URL(baseURL).origin;
  await context.route((url) => url.protocol.startsWith('http') && url.origin !== own, (route) => { elsewhere.push(route.request().url()); return route.abort(); });
  await page.goto('/');
  await page.locator('input[data-kind="data"]').first().setInputFiles({ name: 'offline.csv', mimeType: 'text/csv', buffer: Buffer.from('height,group\n1.5,a\n2.5,b\n') });
  const dialog = page.locator('.import-dialog');
  await expect(dialog).toBeVisible();
  await dialog.locator('button').last().click();
  await expect(dialog).toBeHidden();
  await expect(page.getByText('height').first()).toBeVisible();
  expect(elsewhere).toEqual([]);
});

test('import preview traps keyboard focus, closes with Escape and restores its opener', async ({ page }) => {
  await page.goto('/');
  await page.locator('.data-menu-file[data-kind="data"]').setInputFiles({
    name: 'focus-check.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from('value,group\n1,A\n2,B\n3,A', 'utf8'),
  });
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  const close = dialog.getByRole('button', { name: 'Cancel' }).first();
  await expect(close).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(dialog.getByRole('button', { name: /Confirm|Import data/ }).last()).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(close).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('button', { name: 'Data menu' })).toBeFocused();
});

test('320px viewport keeps the data workspace within the screen width', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/');
  await expect(page.locator('.mobile-menu')).toBeVisible();
  await expect(page.locator('.topbar-right')).toBeVisible();
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    document: document.documentElement.scrollWidth,
    body: document.body.scrollWidth,
    overflowing: [...document.querySelectorAll('body *')].map((element) => {
      const rect = element.getBoundingClientRect();
      return { tag: element.tagName, className: typeof element.className === 'string' ? element.className : '', left: Math.round(rect.left), right: Math.round(rect.right), width: Math.round(rect.width), scrollWidth: element.scrollWidth };
    }).filter((item) => item.right > window.innerWidth + 1 && item.width > 0).sort((a, b) => b.right - a.right).slice(0, 8),
  }));
  expect(dimensions.document, JSON.stringify(dimensions.overflowing)).toBeLessThanOrEqual(dimensions.viewport);
  expect(dimensions.body, JSON.stringify(dimensions.overflowing)).toBeLessThanOrEqual(dimensions.viewport);
});


test('mobile Notebook drawer manages focus and closes with Escape', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await searchAnalyses(page, 'T-tests');
  await selectAnalysis(page, 'groups');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  const toggle = page.locator('.notebook-mobile-toggle');
  await expect(toggle).toBeVisible();
  await toggle.click();
  const notebook = page.locator('#research-notebook');
  await expect(notebook).toHaveClass(/notebook-open/);
  const focusable = notebook.locator('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), summary, [contenteditable="true"], [tabindex]:not([tabindex="-1"])');
  await expect(focusable.first()).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(focusable.last()).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(focusable.first()).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(notebook).not.toHaveClass(/notebook-open/);
  await expect(toggle).toBeFocused();
});


test('a long text in the first row of large data leaves the other rows where they belong', async ({ page }) => {
  await page.goto('/');
  const lines = Array.from({ length: 1000 }, (_, i) => `${i + 1},${i ? 'ok' : 'long answer in a survey '.repeat(15)}`);
  await page.locator('.data-menu-file[data-kind="data"]').setInputFiles({ name: 'answers.csv', mimeType: 'text/csv', buffer: Buffer.from(['id,answer', ...lines].join('\n')) });
  await page.getByRole('dialog').getByRole('button', { name: 'Import data' }).click();
  await expect(page.locator('.worksheet-spacer')).toHaveCount(2);
  const grid = page.locator('.jss_content').first();
  // Rows of other heights than the first one were put out of view: the table was blank.
  await grid.evaluate((element) => { element.scrollTop = element.scrollHeight / 2; });
  await expect(grid.locator('tr[data-y="505"]')).toBeInViewport();
  await grid.evaluate((element) => { element.scrollTop = element.scrollHeight; });
  await expect(grid.locator('tr[data-y="999"]')).toBeInViewport();
});

test('large worksheet and chart workflows remain responsive with many columns', async ({ page }) => {
  test.setTimeout(90000);
  await page.goto('/');
  const headers = Array.from({ length: 10 }, (_, index) => 'measure_' + String(index + 1).padStart(2, '0'));
  const csvRows = [headers.join(',')];
  for (let row = 0; row < 1200; row += 1) {
    csvRows.push(headers.map((_, column) => String(((row + 1) * (column + 3)) % 997 + column)).join(','));
  }
  const startedAt = Date.now();
  await page.locator('.data-menu-file[data-kind="data"]').setInputFiles({
    name: 'large-worksheet.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from(csvRows.join('\n'), 'utf8'),
  });
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Import data' }).click();
  const workspace = page.locator('.analysis-worksheet-heading');
  await expect(workspace).toContainText('1200 rows', { timeout: 30000 });
  await showView(page, 'chart');
  const chart = page.locator('.chart-builder');
  await expect(chart).toHaveAttribute('data-chart-status', 'ready', { timeout: 30000 });
  await expect(chart.locator('.chart-plot > svg, .chart-plot > figure > svg')).toBeVisible();
  await chartTypeChooser(page).selectOption('scatter');
  await expect(chart).toHaveAttribute('data-chart-status', 'ready', { timeout: 30000 });
  await expect(chart.locator('.chart-plot > svg, .chart-plot > figure > svg')).toBeVisible();
  const elapsed = Date.now() - startedAt;
  expect(elapsed, 'large worksheet import and two chart renders').toBeLessThan(45000);
});


test('data and analysis layouts remain within common responsive breakpoints', async ({ page }) => {
  await page.goto('/');
  const widths = [360, 390, 768, 1024, 1280];
  const assertNoPageOverflow = async (view) => {
    const metrics = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      document: document.documentElement.scrollWidth,
      body: document.body.scrollWidth,
      overflowing: [...document.querySelectorAll('body *')].map((element) => {
        const rect = element.getBoundingClientRect();
        return { tag: element.tagName, className: typeof element.className === 'string' ? element.className : '', right: Math.round(rect.right), width: Math.round(rect.width) };
      }).filter((item) => item.right > window.innerWidth + 1 && item.width > 0).slice(0, 6),
    }));
    expect(metrics.document, view + ': ' + JSON.stringify(metrics.overflowing)).toBeLessThanOrEqual(metrics.viewport);
    expect(metrics.body, view + ': ' + JSON.stringify(metrics.overflowing)).toBeLessThanOrEqual(metrics.viewport);
  };
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    await assertNoPageOverflow('data view at ' + width + 'px');
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await searchAnalyses(page, 'T-tests');
  await selectAnalysis(page, 'groups');
  await expect(page.locator('.analysis-top-nav')).toBeVisible();
  await expect(page.locator('.page-heading h1')).toBeHidden();
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    await assertNoPageOverflow('analysis view at ' + width + 'px');
  }
});

 
test('numeric worksheet summary renders a histogram from rStats.js plot data', async ({ page }) => {
  await page.goto('/');
  const scoreItem = page.locator('.column-overview .column-overview-item').filter({ hasText: 'Outcome score' });
  await scoreItem.scrollIntoViewIfNeeded();
  const mini = scoreItem.locator('.column-mini-distribution.is-numeric svg');
  await expect(mini).toBeVisible({ timeout: 30000 });
  await expect(mini).toHaveAttribute('aria-label', /Distribution of Outcome score/);
  await expect(mini.locator('rect')).not.toHaveCount(0);
});

test('variable picker lists variables with mini distributions and keyboard selection', async ({ page }) => {
  await page.goto('/');
  await selectAnalysis(page, 'groups');
  const trigger = page.locator('#outcome-variable');
  await expect(trigger).toHaveAttribute('role', 'combobox');
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await trigger.focus();
  await page.keyboard.press('ArrowDown');
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  const list = page.locator('#outcome-variable-listbox');
  await expect(list.getByRole('option').first()).toBeVisible();
  const age = list.locator('[role="option"][data-value="age"]');
  const histogram = age.locator('.column-mini-distribution.is-numeric svg');
  await expect(histogram).toBeVisible();
  // The basic statistics show beside the option.
  await age.hover();
  const tip = page.locator('.column-row-tip').filter({ hasText: 'Age (years)' });
  await expect(tip).toContainText(/Mean .* SD/);
  await expect(tip).toContainText(/Minimum .* Median .* Maximum/);
  const box = await age.locator('.column-mini-distribution').boundingBox();
  expect(Math.abs(box.width / box.height - 1.5)).toBeLessThan(0.05);
  await page.keyboard.press('Home');
  await expect(trigger).toHaveAttribute('aria-activedescendant', 'outcome-variable-option-0');
  await page.keyboard.press('Escape');
  await expect(list).toBeHidden();
  await expect(trigger).toBeFocused();
  await chooseVariable(page, 'outcome-variable', 'age');
  await expectVariable(page, 'outcome-variable', 'age');
  await expect(page.locator('#outcome-variable-preview')).toContainText('Age');
});

test('survival status can use any two-valued column through the event-value picker', async ({ page }) => {
  await page.goto('/');
  await selectAnalysis(page, 'survival');
  const picker = page.locator('#survival-event-value');
  await expect(picker).toBeVisible();
  await expect(picker).toHaveAttribute('data-value', '1');

  await chooseVariable(page, 'survival-group-variable', '');
  await chooseVariable(page, 'survival-status-variable', 'group');
  await expect(picker.getByRole('radio')).toHaveCount(2);
  await expect(picker).toHaveAttribute('data-value', '');
  await expect(picker.locator('.event-value-problem')).toContainText('Choose which value of the status variable means the event');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.error-banner')).toContainText('Choose which value of the status variable means the event');

  await picker.getByRole('radio', { name: 'Treatment' }).check();
  await expect(picker).toHaveAttribute('data-value', 'Treatment');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.rstats-formatted-output')).toBeAttached();
  await expect(page.locator('.error-banner')).toHaveCount(0);
});

test('row filter in the data pane limits every analysis, is recorded with the result and can be undone', async ({ page }) => {
  await page.goto('/');
  const input = page.locator('#analysis-row-filter-input');
  const status = page.locator('#analysis-row-filter-status');
  await input.fill('Age >= ');
  await expect(status).toContainText('the condition ends too early');
  await input.fill('Age >= 45 & Grop == "Treatment"');
  await expect(status).toContainText('there is no column "Grop"');
  await input.fill('Age >= 45 & Group == "Treatment"');
  await expect(status).toContainText('Matches 7 of 24 rows');
  await page.locator('.row-filter-bar').first().getByRole('button', { name: 'Apply' }).click();
  await expect(page.locator('.row-filter-active').first()).toContainText('Filtered: 7 of 24 rows');

  await selectAnalysis(page, 'descriptives');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.analysis-rows-used')).toContainText('Rows used: 7 / 24');
  await expect(page.locator('.analysis-row-filter')).toContainText('Age >= 45 & Group == "Treatment"');

  await selectAnalysis(page, 'data');
  await pressUndo(page);
  await expect(page.locator('.row-filter-active')).toHaveCount(0);
  await expect(input).toHaveValue('');
});

test('messages appear as wide top-centre toasts without repeats, and a deleted block comes back with Undo', async ({ page }) => {
  await page.goto('/');
  await workMenu(page, 'Save in this browser');
  const toast = page.locator('.app-toast');
  await expect(toast).toHaveCount(1);
  await expect(toast).toHaveAttribute('data-tone', 'success');
  await workMenu(page, 'Save in this browser');
  await expect(toast).toHaveCount(1);
  await expect(toast).toContainText('×2');
  const box = await toast.boundingBox();
  const viewport = page.viewportSize();
  // Top centre, at most 800px wide.
  expect(Math.abs(box.x + box.width / 2 - viewport.width / 2)).toBeLessThan(2);
  expect(box.width).toBeLessThanOrEqual(800);
  expect(box.width).toBeGreaterThan(600);
  expect(box.y).toBeLessThan(40);
  await toast.getByRole('button', { name: 'Close this message' }).click();
  await expect(toast).toHaveCount(0);

  await selectAnalysis(page, 'descriptives');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  const notebook = page.locator('#research-notebook');
  await expect(notebook.locator('.notebook-block')).toHaveCount(1);
  await page.locator('.notebook-block.active .notebook-block-actions button[aria-label="Delete"]').click();
  await expect(notebook.locator('.notebook-block')).toHaveCount(0);
  const deletedToast = page.locator('.app-toast').filter({ hasText: 'Deleted' });
  await deletedToast.getByRole('button', { name: 'Undo' }).click();
  await expect(notebook.locator('.notebook-block')).toHaveCount(1);
  // Redo deletes it again; Ctrl+Z brings it back.
  await pressRedo(page);
  await expect(notebook.locator('.notebook-block')).toHaveCount(0);
  await page.keyboard.press('Control+z');
  await expect(notebook.locator('.notebook-block')).toHaveCount(1);
});

test('variable details define missing codes and category order without changing the data', async ({ page }) => {
  await page.goto('/');
  await page.locator('.column-overview .column-overview-item').filter({ hasText: 'Outcome score' }).click();
  const details = page.locator('dialog.variable-inspector');
  await details.getByLabel('Value treated as missing').fill('18');
  await details.getByRole('button', { name: 'Add', exact: true }).click();
  await expect(details.locator('.missing-code-list')).toContainText('18');
  await expect(details.locator('.variable-user-missing-count')).toHaveText('2');
  await expect(page.locator('.worksheet-host td.worksheet-user-missing')).toHaveCount(2);
  await page.keyboard.press('Escape');

  await selectAnalysis(page, 'descriptives');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.analysis-user-missing')).toContainText('Score 2');

  await selectAnalysis(page, 'data');
  await page.locator('.column-overview .column-overview-item').filter({ hasText: 'Synthetic ordinal' }).click();
  const levels = details.locator('.level-order-list li');
  await expect(levels).toHaveText([/Low/, /Medium/, /High/]);
  await expect(details.getByRole('button', { name: /^Move (up|down)/ })).toHaveCount(0);
  await details.getByRole('button', { name: 'Low: drag to reorder' }).focus();
  await page.keyboard.press('Alt+ArrowDown');
  await expect(levels).toHaveText([/Medium/, /Low/, /High/]);
  await expect(details.getByRole('button', { name: 'Low: drag to reorder' })).toBeFocused();
  await dragHandle(page, details.getByRole('button', { name: 'High: drag to reorder' }), levels.nth(1));
  await expect(levels).toHaveText([/Medium/, /High/, /Low/]);
  await pressUndo(page);
  await expect(levels).toHaveText([/Medium/, /Low/, /High/]);

  // Changing the storage type keeps the ordinal role.
  await details.getByLabel('Data type').selectOption('text');
  await expect(details.getByLabel('Measurement level')).toHaveValue('ordinal');
});

test('columns not used are hidden from the worksheet and the analysis variable lists', async ({ page }) => {
  await page.goto('/');
  const panel = page.locator('.excluded-columns-panel').first();
  await panel.locator('summary').click();
  await panel.getByRole('button', { name: 'Age', exact: true }).click();
  await expect(panel.locator('.excluded-columns-summary')).toHaveText('1 hidden');
  await expect(page.locator('.worksheet-host thead tr:first-child td').filter({ hasText: /^Age/ })).toBeHidden();
  await expect(page.locator('.column-overview .column-overview-item')).toHaveCount(6);

  await selectAnalysis(page, 'descriptives');
  await page.locator('#analysis-variable').click();
  await expect(page.locator('#analysis-variable-listbox [role="option"][data-value="age"]')).toHaveCount(0);
  await page.keyboard.press('Escape');

  await pressUndo(page);
  await page.locator('#analysis-variable').click();
  await expect(page.locator('#analysis-variable-listbox [role="option"][data-value="age"]')).toHaveCount(1);
});

test('the category order defined in variable details orders the frequency table', async ({ page }) => {
  await page.goto('/');
  await page.locator('.column-overview .column-overview-item').filter({ hasText: 'Synthetic ordinal' }).click();
  const details = page.locator('dialog.variable-inspector');
  await details.getByRole('button', { name: 'High: drag to reorder' }).focus();
  await page.keyboard.press('Alt+Home');
  await expect(details.locator('.level-order-list li')).toHaveText([/High/, /Low/, /Medium/]);
  await page.keyboard.press('Escape');

  await selectAnalysis(page, 'frequencies');
  await chooseVariable(page, 'frequency-variable', 'severity');
  await page.locator('.run-button').click();
  const firstCells = page.locator('[data-table="frequencies"] tbody tr th:first-child');
  await expect(firstCells).toHaveText(['High', 'Low', 'Medium']);
});

test('worksheet right-click menu adds computed columns, rows and conversions, all undoable', async ({ page }) => {
  await page.goto('/');
  const card = page.locator('.analysis-worksheet-heading');
  const menu = page.locator('.jcontextmenu');
  const scoreHeader = page.locator('.worksheet-host thead tr:first-child td[data-x="4"]');

  await scoreHeader.click({ button: 'right' });
  await menu.getByText('Calculate a new column…', { exact: true }).click();
  const dialog = page.locator('.transform-dialog:not(.reshape-dialog)');
  await expect(dialog).toBeVisible();
  await dialog.locator('#transform-name').fill('double_score');
  await dialog.locator('#transform-expression').fill('Score * ');
  await expect(dialog.locator('#transform-expression-problem')).toContainText('ends too early');
  await expect(dialog.locator('.transform-submit')).toBeDisabled();
  await dialog.locator('#transform-expression').fill('Score * 2');
  await expect(dialog.locator('.preview-rows')).toContainText('36');
  await dialog.locator('.transform-submit').click();
  await expect(dialog).toBeHidden();
  await expect(card).toContainText('8 Variables');
  await expect(page.locator('.worksheet-host thead tr:first-child td[data-x="5"]')).toContainText('double_score');
  await expect(page.locator('.worksheet-host tbody tr:first-child td[data-x="5"]')).toHaveText('36');
  await pressUndo(page);
  await expect(card).toContainText('7 Variables');

  await page.locator('.worksheet-host tbody tr:first-child td[data-x="2"]').click({ button: 'right' });
  await menu.getByText('Insert row below', { exact: true }).click();
  await expect(card).toContainText('25 rows');
  await pressUndo(page);
  await expect(card).toContainText('24 rows');

  await page.locator('.worksheet-host thead tr:first-child td[data-x="2"]').click({ button: 'right' });
  await menu.getByText('Convert to numbers', { exact: true }).click();
  await expect(page.locator('.app-toast').filter({ hasText: '24 value(s) in Group' })).toBeVisible();
  await pressUndo(page);
  await expect(page.locator('.worksheet-host tbody tr:first-child td[data-x="2"]')).toHaveText('Control');

  await page.locator('.worksheet-host thead tr:first-child td[data-x="3"]').click({ button: 'right' });
  await menu.getByText('Delete column', { exact: true }).click();
  await expect(card).toContainText('6 Variables');
  await page.locator('.app-toast').filter({ hasText: 'Deleted: Age' }).getByRole('button', { name: 'Undo' }).click();
  await expect(card).toContainText('7 Variables');
});

test.describe('Research Notebook', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('is open on wide screens from the start (no rail to unfold)', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    await expect(page.locator('#research-notebook')).toBeVisible();
    await expect(page.locator('.notebook-rail')).toHaveCount(0);
  });
});

test('input errors name the field, the problem and the fix', async ({ page }) => {
  await page.goto('/');
  await selectAnalysis(page, 'groups');
  const error = page.locator('.error-banner');

  // No column chosen in a required field.
  await selectAnalysis(page, 'repeated');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(error).toContainText('Choose at least two columns of measurements.');

  // The chosen column is no longer numeric.
  await selectAnalysis(page, 'one-sample');
  await page.locator('.worksheet-host thead tr:first-child td[data-x="4"]').first().click({ button: 'right' });
  await page.locator('.jcontextmenu').getByText('Convert to text', { exact: true }).click();
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(error).toContainText('“Outcome score”, selected for “Outcome variable”, is not a numeric column.');
  await expect(error).toContainText('right-click menu');
});

test('an error raised in a calculation says what to do; the original words are folded under it', async ({ page }) => {
  await page.goto('/');
  await page.locator('#analysis-row-filter-input').fill('Score == 18');
  await page.locator('.row-filter-bar').first().getByRole('button', { name: 'Apply' }).click();
  await selectAnalysis(page, 'one-sample');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  const error = page.locator('.error-banner');
  await expect(error).toContainText('The values do not vary: they are the same in a column, or within each group.');
  await expect(error).not.toContainText('rStats.js');
  await expect(error.getByText('data are essentially constant')).toBeHidden();
  await error.getByText('Details of the error').click();
  await expect(error.getByText('data are essentially constant')).toBeVisible();
});

test('worksheet search highlights matching cells, lists them and jumps to one without filtering rows', async ({ page }) => {
  await page.goto('/');
  const host = page.locator('.worksheet-host');
  await expect(host.locator('tbody tr')).toHaveCount(24);
  // Only Studio's toolbar: no Jspreadsheet font, border or colour controls.
  await expect(page.locator('.jss_toolbar')).toHaveCount(0);

  const input = page.getByRole('searchbox', { name: 'Find in worksheet' });
  await input.fill('treat');
  await input.press('Enter');
  const dialog = page.locator('.worksheet-search-dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText('12 cell(s) match “treat”.');
  await expect(host.locator('td.worksheet-search-hit')).toHaveCount(12);
  await expect(host.locator('tbody tr')).toHaveCount(24);

  await dialog.locator('.worksheet-search-go').nth(11).click();
  await expect(dialog).toBeHidden();
  await expect(host.locator('td.highlight-selected')).toHaveText('Treatment');
  await expect(host.locator('td.worksheet-search-hit')).toHaveCount(12);

  await page.getByRole('button', { name: 'Clear search and highlights' }).click();
  await expect(host.locator('td.worksheet-search-hit')).toHaveCount(0);
  await expect(input).toHaveValue('');

  await input.fill('no such value');
  await input.press('Enter');
  await expect(dialog).toContainText('No cells match “no such value”.');
  await dialog.getByRole('button', { name: 'Close' }).click();
  await expect(dialog).toBeHidden();
});

test('(i) explanations open on tap or click and close with Escape or a press outside', async ({ page }) => {
  await page.goto('/');
  const button = page.getByRole('button', { name: 'About: Row filter' }).first();
  const panel = page.locator('.info-tip-panel.is-open');
  await expect(button).toHaveAttribute('aria-expanded', 'false');
  await button.click();
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await expect(panel).toContainText('Write a condition in R style.');
  await page.keyboard.press('Escape');
  await expect(panel).toHaveCount(0);
  await expect(button).toBeFocused();

  const privacy = page.getByRole('button', { name: 'About: Privacy' });
  await privacy.click();
  await expect(panel).toContainText('Data is processed in this browser.');
  await page.locator('.worksheet-host').click({ position: { x: 5, y: 5 } });
  await expect(panel).toHaveCount(0);
});

test('(i) explanations can be read in a dialog and stay within a low window', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 600 });
  await page.goto('/');
  const panel = page.locator('.info-tip-panel.is-open');
  await selectAnalysis(page, 'contingency');
  const buttons = page.locator('#main-content .form-field .info-tip-button:visible');
  for (let index = 0; index < await buttons.count(); index += 1) {
    await buttons.nth(index).click();
    await expect.poll(() => panel.evaluate((tip) => { const { top, bottom } = tip.getBoundingClientRect(); return top >= 0 && bottom <= innerHeight; })).toBe(true);
    await page.keyboard.press('Escape');
  }
  await page.locator('.data-menu-button').click();
  await page.getByText('Open sample data', { exact: false }).first().click();
  const dialog = page.locator('dialog[open]');
  await dialog.locator('.info-tip-button').first().click();
  await expect.poll(() => panel.evaluate((tip) => { const { x, y, width, height } = tip.getBoundingClientRect(); return tip.contains(document.elementFromPoint(x + width / 2, y + height / 2)); })).toBe(true);
  await page.keyboard.press('Escape');
  await expect(panel).toHaveCount(0);
  await expect(dialog).toHaveCount(1);
});

test('only one (i) explanation is open: resting on another closes the one kept open by a click', async ({ page }) => {
  await page.goto('/');
  await selectAnalysis(page, 'groups');
  const buttons = page.locator('#main-content .form-field .info-tip-button:visible');
  const panel = page.locator('.info-tip-panel.is-open');
  await buttons.nth(0).click();
  await expect(panel).toHaveCount(1);
  await buttons.nth(1).hover();
  await expect(buttons.nth(1)).toHaveAttribute('aria-expanded', 'true');
  await expect(panel).toHaveCount(1);
  await expect(buttons.nth(0)).toHaveAttribute('aria-expanded', 'false');
  await page.mouse.move(0, 0);
  await expect(panel).toHaveCount(0);
  await buttons.nth(1).click();
  await buttons.nth(0).focus();
  await page.keyboard.press('Enter');
  await expect(panel).toHaveCount(1);
  await expect(buttons.nth(0)).toHaveAttribute('aria-expanded', 'true');
});

test('a numeric column can be treated as ordered categories from the worksheet menu and back', async ({ page }) => {
  await page.goto('/');
  const menu = page.locator('.jcontextmenu');
  const scoreHeader = page.locator('.worksheet-host thead tr:first-child td[data-x="4"]');
  await scoreHeader.click({ button: 'right' });
  await menu.getByText('Treat as ordered categories', { exact: true }).click();
  const scoreCard = page.locator('.column-overview-item').filter({ hasText: 'Outcome score' });
  await expect(scoreCard).toContainText('Ordinal');
  // The values are unchanged.
  await expect(page.locator('.worksheet-host tbody tr:first-child td[data-x="4"]')).toHaveText('18');

  // Numeric pickers no longer offer it; it is now a categorical column.
  await selectAnalysis(page, 'one-sample');
  await page.locator('#outcome-variable').click();
  await expect(page.locator('#outcome-variable-listbox [role="option"][data-value="age"]')).toHaveCount(1);
  await expect(page.locator('#outcome-variable-listbox [role="option"][data-value="score"]')).toHaveCount(0);
  await page.keyboard.press('Escape');

  await selectAnalysis(page, 'data');
  await page.locator('.worksheet-host thead tr:first-child td[data-x="4"]').click({ button: 'right' });
  await expect(menu.getByText('Treat as numbers', { exact: true })).toBeVisible();
  await page.keyboard.press('Escape');
  await pressUndo(page);
  await expect(scoreCard).toContainText('Continuous');
});

test('the Data menu works from the keyboard, and the centre switches between overview and chart', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.data-overview')).toBeVisible();
  const button = page.getByRole('button', { name: 'Data menu' });
  await button.focus();
  await page.keyboard.press('ArrowDown');
  const menu = page.getByRole('menu', { name: 'Data menu' });
  await expect(menu.getByRole('menuitem', { name: 'Import data' })).toBeFocused();
  await page.keyboard.press('End');
  await expect(menu.getByRole('menuitem', { name: 'Change history' })).toBeFocused();
  await page.keyboard.press('ArrowUp');
  await expect(menu.getByRole('menuitem', { name: 'Add variable' })).toBeFocused();
  // The views are chosen above the centre, not in this menu.
  for (const name of ['Data overview', 'Chart', 'Table 1']) await expect(menu.getByRole('menuitem', { name })).toHaveCount(0);
  await page.keyboard.press('Escape');
  await showView(page, 'chart');
  await expect(page.locator('.data-chart .chart-builder')).toBeVisible();
  await expect(page.locator('.options-card')).toHaveCount(0);
  await button.focus();
  await page.keyboard.press('Enter');
  await expect(menu.getByRole('menuitem', { name: 'Import data' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(button).toBeFocused();
  // The header has no Data/Analysis tabs, and no link but the name of the app; the demo for developers is linked from "About this app" only.
  await expect(page.locator('.topbar a:not(.topbar-home)')).toHaveCount(0);
  await page.locator('.settings-button').click();
  const demo = page.locator('.settings-about a[href="https://numero-uno-jpn.github.io/rStats.js/demo/"]');
  await expect(demo).toHaveAttribute('target', '_blank');
  await page.keyboard.press('Escape');
  await expect(page.locator('.view-switch button')).toHaveCount(0);
});

test('on a phone the worksheet pane and the data overview each take the full width', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.locator('.data-overview')).toBeVisible();
  for (const selector of ['.analysis-worksheet-pane', '.data-overview']) {
    const box = await page.locator(selector).boundingBox();
    expect(box.width, selector).toBeGreaterThan(340);
  }
});

test('on a wide screen the page does not scroll; the centre and side panes scroll on their own', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 560 });
  await page.goto('/');
  await expect(page.locator('.data-overview')).toBeVisible();
  const sizes = await page.evaluate(() => ({ page: document.scrollingElement.scrollHeight, viewport: innerHeight }));
  expect(sizes.page).toBeLessThanOrEqual(sizes.viewport);
  const centre = page.locator('.centre-pane');
  const pane = page.locator('.analysis-worksheet-pane');
  const top = async (locator) => Math.round(await locator.evaluate((element) => element.getBoundingClientRect().top));
  const paneBefore = await top(pane);
  // The overview grows while its charts are drawn: before that there is nothing to scroll.
  await expect.poll(() => centre.evaluate((element) => { element.scrollTop = 400; return element.scrollTop; })).toBeGreaterThan(0);
  // The worksheet pane does not move while the centre scrolls, and the centre ends at the Notebook pane.
  expect(await top(pane)).toBe(paneBefore);
  const centreRight = await centre.evaluate((element) => element.getBoundingClientRect().right);
  const notebookLeft = await page.locator('.notebook-inspector').evaluate((element) => element.getBoundingClientRect().left);
  expect(centreRight).toBeLessThanOrEqual(notebookLeft);
});

test('the report builder previews the exported HTML and follows the settings', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await selectAnalysis(page, 'descriptives');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('#research-notebook .notebook-block')).toHaveCount(1);
  await page.locator('.notebook-report-button').click();
  const dialog = page.locator('.report-builder-dialog');
  const preview = page.frameLocator('.report-preview-frame');
  await dialog.locator('.report-title-field input').fill('Preview check report');
  await expect(preview.locator('h1')).toHaveText('Preview check report');
  // The calculations in both languages (docs/UI_SPECIFICATION.ja.md §82).
  await expect(preview.getByText('Code (JavaScript)')).toHaveCount(1);
  await expect(preview.getByText('Code (R)')).toHaveCount(1);
  await expect(preview.locator('.dataset-summary')).toHaveCount(1);
  await dialog.locator('.report-cover summary').click();
  await dialog.getByLabel('Include dataset summary').uncheck();
  await expect(preview.locator('.dataset-summary')).toHaveCount(0);
  // Side by side on a wide screen.
  const body = await dialog.locator('.report-builder-body').boundingBox();
  const frame = await dialog.locator('.report-preview').boundingBox();
  expect(frame.x).toBeGreaterThan(body.x + body.width - 2);
});

test('report sections are reordered with the handle (Alt+arrows or a drag), with no up/down buttons', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 1400 });
  await page.goto('/');
  await selectAnalysis(page, 'groups');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.result-figure-table').first()).toBeVisible({ timeout: 15000 });
  await selectAnalysis(page, 'descriptives');
  await page.getByRole('button', { name: /Run analysis/ }).click();
  await expect(page.locator('.notebook-block')).toHaveCount(2);
  await page.locator('.notebook-report-button').click();
  const dialog = page.locator('.report-builder-dialog');
  const titles = dialog.locator('.report-section-name strong');
  await expect(titles).toHaveCount(2);
  const [first, second] = [await titles.nth(0).textContent(), await titles.nth(1).textContent()];
  await expect(dialog.locator('.report-section-editor button[aria-label="Move up"]')).toHaveCount(0);
  await dialog.getByRole('button', { name: first + ': drag to reorder' }).focus();
  await page.keyboard.press('Alt+ArrowDown');
  await expect(titles.nth(0)).toHaveText(second);
  await expect(dialog.getByRole('button', { name: first + ': drag to reorder' })).toBeFocused();
  await dialog.locator('.report-section-handle').nth(1).scrollIntoViewIfNeeded();
  await dragHandle(page, dialog.locator('.report-section-handle').nth(1), dialog.locator('.report-section-editor').nth(0));
  await expect(titles.nth(0)).toHaveText(first);
});
