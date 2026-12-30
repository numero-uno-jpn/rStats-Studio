import { expect, test } from '@playwright/test';
import { chooseColumns } from './helpers/choose-columns.js';
import { pickColumn } from './helpers/pick-column.js';

// Which rows and values a chart is drawn from, and what it says about those left out.
async function load(page, csv, { options = {}, locale = 'en' } = {}) {
  await page.addInitScript(([saved, language]) => {
    localStorage.setItem('rStatsStudioChartOptions', JSON.stringify(saved));
    localStorage.setItem('rStatsStudioLocale', language);
  }, [options, locale]);
  await page.goto('/');
  await page.locator('input[data-kind="data"]').setInputFiles({ name: 'k.csv', mimeType: 'text/csv', buffer: Buffer.from(csv) });
  await page.locator('.import-dialog button').last().click();
  await expect(page.locator('.import-dialog')).toHaveCount(0);
}
/** Load a project with the present data after a change of its definitions (missing codes). */
async function redefine(page, change) {
  const project = await page.evaluate(() => JSON.parse(JSON.stringify(window.__rStatsStudioTest.project())));
  change(project.dataset);
  delete project.integrity;
  page.on('dialog', (dialog) => dialog.accept());
  await page.locator('input.work-menu-file').setInputFiles({ name: 'p.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(project)) });
  await page.locator('.app-dialog').getByRole('button', { name: 'Open', exact: true }).click(); // replaces unsaved work
  await expect.poll(() => page.evaluate(() => window.__rStatsStudioTest.project().dataset.variables.some(({ missingCodes }) => missingCodes?.length))).toBe(true);
}
async function charts(page, kind) {
  await page.locator('.centre-view-switch [data-view="chart"]:visible').first().click();
  await page.locator('.chart-type-picker-button:visible, #centre-nav-picker button:visible').first().click();
  await page.locator(`[data-section="${kind}"]:visible`).first().click();
}
async function tableOf(page) {
  const chart = page.locator('.plot-chart').filter({ has: page.locator('.chart-plot') }).first();
  await chart.locator('.plot-chart-menu-button').click();
  await page.locator('.plot-chart-menu:visible [data-action="table"]').click();
  return chart.locator('.plot-chart-table tbody tr');
}

test('a missing code is no value in a chart; with a row filter, a note says that all the rows are drawn', async ({ page }) => {
  await load(page, 'g,h,y\na,p,10\na,p,\na,q,20\nb,p,4\nb,q,6\nb,q,999\nb,p,5', { options: { bar: { barValue: 'mean', barSort: 'level' } } });
  await redefine(page, (dataset) => { dataset.variables.find(({ name }) => name === 'y').missingCodes = ['999']; });
  await charts(page, 'bar');
  await expect(page.locator('.chart-unfiltered')).toHaveCount(0);
  const rows = await tableOf(page);
  await expect(rows).toHaveText([/a\s*15\s*2/, /b\s*5\s*3/]);
  await page.locator('#analysis-row-filter-input').fill('h == "p"');
  await page.locator('.row-filter-bar').first().getByRole('button', { name: 'Apply' }).click();
  await expect(page.locator('.chart-unfiltered')).toContainText('all 7 rows');
  await expect(rows).toHaveText([/a\s*15\s*2/, /b\s*5\s*3/]);
});

test('panels each have their own summary', async ({ page }) => {
  const rows = Array.from({ length: 20 }, (_, i) => `${i % 2 ? 'yes' : 'no'},A,${i % 2 ? 10 + i : i}\n${i % 2 ? 'yes' : 'no'},B,${(i * 7) % 11}`);
  await load(page, 'out,site,x\n' + rows.join('\n'), { options: { scatter: { yMin: 0, yMax: 10 } } });
  await charts(page, 'roc');
  await pickColumn(page, 'chart-x', 'out');
  await expect(page.locator('.chart-summary')).toHaveCount(1);
  await pickColumn(page, 'chart-option-facetBy', 'site');
  await expect(page.locator('.chart-summary')).toHaveCount(2);
  const [a, b] = await page.locator('.chart-summary').allTextContents();
  expect(a).toMatch(/AUC/);
  expect(b).not.toBe(a);
});

test('an axis range leaves out the points beyond it, and says how many', async ({ page }) => {
  await load(page, 'x,y\n1.5,1\n2.5,2\n3.5,3\n4.5,80\n5.5,5', { options: { scatter: { yMin: 0, yMax: 10 } } });
  await charts(page, 'scatter');
  await expect(page.locator('.chart-summary')).toContainText('not drawn: 1');
  await expect(page.locator('.chart-plot svg[role="img"] circle')).toHaveCount(4);
  await page.locator('#chart-option-yMax').fill('100');
  await page.locator('#chart-option-yMax').press('Tab');
  await expect(page.locator('.chart-plot svg[role="img"] circle')).toHaveCount(5);
  await expect(page.locator('.chart-summary')).toHaveCount(0);
});

test('the row in the charts of a regression is the row of the worksheet', async ({ page }) => {
  // The first row is filtered out and the third has no x.
  await load(page, 'x,y,keep\n1.5,2,no\n2.5,3,yes\n,9,yes\n4.5,5.5,yes\n5.5,5,yes\n6.5,8,yes\n7.5,8,yes');
  await page.locator('#analysis-row-filter-input').fill('keep == "yes"');
  await page.locator('.row-filter-bar').first().getByRole('button', { name: 'Apply' }).click();
  await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  await page.locator('[data-section="regression"]:visible').first().click();
  await pickColumn(page, 'outcome-variable', 'y');
  const x = await page.evaluate(() => window.__rStatsStudioTest.project().dataset.variables.find(({ name }) => name === 'x').id);
  await chooseColumns(page, 'predictor-variable', [x]);
  await page.getByRole('button', { name: /Run analysis/ }).click();
  for (const place of ['.linear-regression-calibration .plot-chart', '.analysis-diagnostics .plot-chart']) {
    const chart = page.locator(place).first();
    await chart.locator('.plot-chart-menu-button').click();
    await page.locator('.plot-chart-menu:visible [data-action="table"]').click();
    await expect(chart.locator('.plot-chart-table tbody tr td:first-child')).toHaveText(['2', '4', '5', '6', '7']);
  }
});

test('the fields of columns with long names stay beside each other; the words of an autocorrelation chart are Japanese', async ({ page }) => {
  const [first, second] = ['a very long name of a column that does not fit in the field', 'another very long column name for the vertical axis'];
  await load(page, [`${first},${second},z`, ...Array.from({ length: 30 }, (_, i) => `${i + 0.5},${i * 1.5 + (i % 4)},${i % 3}`)].join('\n'), { locale: 'ja' });
  await charts(page, 'scatter');
  await pickColumn(page, 'chart-x', first);
  await pickColumn(page, 'chart-y', second);
  const overflow = await page.locator('.chart-controls .chart-column-field').evaluateAll((fields) => fields.map((field) => field.querySelector('button').getBoundingClientRect().right - field.getBoundingClientRect().right));
  for (const over of overflow) expect(over).toBeLessThanOrEqual(1);
  await charts(page, 'acf');
  await expect(page.locator('.chart-plot svg[role="img"]')).toContainText('ラグ');
  await expect(page.locator('.chart-controls')).toContainText('欠損値');
  await expect(page.locator('.chart-controls')).not.toContainText('missingValues');
});

/** The chart as it is saved ("Save as SVG"). */
async function savedSvg(page) {
  await page.locator('.plot-chart').filter({ has: page.locator('.chart-plot') }).first().locator('.plot-chart-menu-button').click();
  const download = page.waitForEvent('download');
  await page.getByRole('menuitem', { name: 'Save as SVG' }).click();
  return Buffer.concat(await (await (await download).createReadStream()).toArray()).toString('utf8');
}

test('the legends of shapes and of a continuous colour are in the saved chart, too', async ({ page }) => {
  await load(page, 'x,y,arm,dose\n' + Array.from({ length: 12 }, (_, i) => `${i + 0.5},${(i * 5) % 7},${i % 2 ? 'Placebo' : 'Active'},${i * 10 + 0.5}`).join('\n'), { options: { scatter: { shapeByGroup: true, colorMode: 'single' } } });
  await charts(page, 'scatter');
  await pickColumn(page, 'chart-x', 'x');
  await pickColumn(page, 'chart-y', 'y');
  await pickColumn(page, 'chart-group', 'arm');
  await expect(page.locator('.chart-plot figure')).toContainText('Placebo');
  const shapes = await savedSvg(page);
  for (const name of ['Active', 'Placebo']) expect(shapes).toContain(`>${name}</text>`);
  await pickColumn(page, 'chart-option-colorBy', 'dose');
  await expect(page.locator('.chart-plot [class*="-ramp"]')).toHaveCount(1);
  expect(await savedSvg(page)).toMatch(/-ramp/);
});

test('a group has the same colour in each panel, also where another group is missing', async ({ page }) => {
  await load(page, 'x,y,arm,site\n1.5,2,A,north\n2.5,3,B,north\n3.5,5,A,north\n1.5,4,B,south\n2.5,1,B,south\n3.5,2,B,south');
  await charts(page, 'scatter');
  await pickColumn(page, 'chart-x', 'x');
  await pickColumn(page, 'chart-y', 'y');
  await pickColumn(page, 'chart-group', 'arm');
  await pickColumn(page, 'chart-option-facetBy', 'site');
  await expect(page.locator('.chart-panel')).toHaveCount(2);
  const colours = (n) => page.locator('.chart-panel').nth(n).locator('svg[role="img"] circle').evaluateAll((dots) => [...new Set(dots.map((dot) => getComputedStyle(dot).fill + getComputedStyle(dot).stroke))]);
  await expect.poll(async () => (await colours(0)).length).toBe(2);
  const [north, south] = [await colours(0), await colours(1)];
  expect(south).toHaveLength(1);
  expect(north.indexOf(south[0])).toBe(1);
});

test('a column that can no longer be used is chosen again alone, and that is said', async ({ page }) => {
  await load(page, 'g,h,y,z\na,p,10,1\na,q,20,2\nb,p,4,3\nb,q,6,4\nb,p,5,5', { options: { bar: { barValue: 'mean' } } });
  await charts(page, 'bar');
  await pickColumn(page, 'chart-x', 'h');
  await pickColumn(page, 'chart-y', 'z');
  await page.locator('.worksheet-host thead tr:first-child td[data-x="2"]').click({ button: 'right' });
  await page.locator('.jcontextmenu').getByText('Delete column', { exact: true }).click();
  await expect(page.getByText('“h” can no longer be used in this chart')).toBeVisible();
  await expect(page.locator('#chart-x')).toContainText('g');
  await expect(page.locator('#chart-y')).toContainText('z');
});

test('many points are one image, and can still be read, right-clicked and chosen', async ({ page }) => {
  const rows = Array.from({ length: 1500 }, (_, i) => `${i % 50},${(i * 7) % 40},${i % 5}`);
  await load(page, 'x,y,z\n' + rows.join('\n'));
  await charts(page, 'scatter');
  const svg = page.locator('.chart-plot svg[role="img"]');
  await expect(svg.locator('image')).toHaveAttribute('data-points', '1500');
  await expect(svg.locator('circle')).toHaveCount(0);
  await expect(page.locator('.chart-hint').filter({ hasText: 'Every point is drawn' })).toHaveCount(1);
  const box = await svg.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await expect(svg.locator('g[aria-label="tip"]')).toContainText('x');
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2, { button: 'right' });
  await expect(page.locator('.plot-chart-context-menu')).toBeVisible();
  await page.keyboard.press('Escape');
  await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.3);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.7, box.y + box.height * 0.7, { steps: 3 });
  await page.mouse.up();
  await expect(page.locator('.chart-brush-status')).toBeVisible();
});

test('more than 1,000 rows with a bar, line or bubble each are an image, every row counted, and can still be read', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const rows = Array.from({ length: 1500 }, (_, i) => `${20 + ((i * 13) % 60)},${50 + ((i * 7) % 20)},${40 + ((i * 11) % 35)}`);
  await load(page, 'x,y,z\n' + rows.join('\n'));
  const svg = page.locator('.chart-plot svg[role="img"]');
  for (const [kind, name] of [['waterfall', 'data-rows'], ['dumbbell', 'data-rows'], ['swimmer', 'data-rows'], ['parallel', 'data-rows'], ['bubble', 'data-points']]) {
    await charts(page, kind);
    await expect(svg.locator(`image[${name}]`), kind).toHaveAttribute(name, '1500');
    expect(await svg.locator('rect, path, line, circle').count(), kind).toBeLessThan(400);
    await expect(page.locator('.chart-hint').filter({ hasText: 'Every row is drawn' }), kind).toHaveCount(kind === 'bubble' ? 0 : 1);
  }
  await charts(page, 'waterfall');
  await expect(svg.locator('image[data-rows]')).toHaveCount(1);
  const box = await svg.boundingBox();
  await page.mouse.move(box.x + box.width / 4, box.y + box.height / 3);
  await expect(svg.locator('g[aria-label="tip"]')).not.toBeEmpty();
  expect(errors).toEqual([]);
});

test('while many rows are drawn the page says so and stays usable, and only the last chart asked for appears', async ({ page }) => {
  test.setTimeout(90_000);
  const rows = Array.from({ length: 40000 }, (_, i) => `${20 + ((i * 13) % 601) / 10},${50 + ((i * 7) % 203) / 10},${40 + ((i * 11) % 351) / 10}`);
  await load(page, 'x,y,z\n' + rows.join('\n'));
  await charts(page, 'scatter');
  const svg = page.locator('.chart-plot svg[role="img"]');
  await expect(svg.locator('image[data-points="40000"]')).toHaveCount(1, { timeout: 30_000 });
  const working = page.getByRole('status').filter({ hasText: 'Drawing…' });
  await expect(working).toHaveCount(0);
  await charts(page, 'dumbbell');
  await expect(working).toBeVisible();
  await expect(working.locator('.drawing-note-spinner')).toHaveCount(1);
  // Another chart before this one is there.
  await charts(page, 'parallel');
  await expect(svg.locator('image[data-rows="40000"]')).toHaveAttribute('href', /^data:image\/png/, { timeout: 30_000 });
  await expect(svg).toHaveAttribute('aria-label', /Parallel/);
  await expect(working).toHaveCount(0);
  await expect(page.locator('.chart-builder')).toHaveAttribute('data-chart-status', 'ready');
});
