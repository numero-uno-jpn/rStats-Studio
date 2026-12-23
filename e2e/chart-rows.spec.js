import { expect, test } from '@playwright/test';
import { chooseColumns } from './helpers/choose-columns.js';
import { pickColumn } from './helpers/pick-column.js';

// Which rows and values a chart is drawn from, and what it says about those left out.
async function load(page, csv, { options = {}, locale = 'en' } = {}) {
  await page.addInitScript(([saved, language]) => {
    localStorage.setItem('rStatsStudioChartOptions', JSON.stringify(saved));
    localStorage.setItem('rStatsStudioLocale', language);
  }, [options, locale]);
  await page.goto('/rStats-Studio/');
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
  await page.locator('input.work-menu-file').setInputFiles({ name: 'p.rstatsproj', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(project)) });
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
