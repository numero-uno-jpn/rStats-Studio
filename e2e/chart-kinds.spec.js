import { test, expect } from '@playwright/test';

// The chart types of charts/chart-kinds.js in the chart tool.
const rows = Array.from({ length: 40 }, (_, i) => [`P${i + 1}`, ['North', 'South', 'East', 'West'][i % 4], i % 2 ? 'M' : 'F', 20 + ((i * 13) % 60), 50 + ((i * 7) % 20), i % 10 ? 40 + ((i * 11) % 35) : 0, ['Slip', 'Slip', 'Slip', 'Lapse', 'Rule'][i % 5]].join(','));
const csv = ['id,site,sex,age,before,after,cause', ...rows].join('\n');

async function openCharts(page) {
  await page.goto('/');
  await page.locator('input[data-kind="data"]').setInputFiles({ name: 'kinds.csv', mimeType: 'text/csv', buffer: Buffer.from(csv) });
  await page.locator('.import-dialog button').last().click();
  await expect(page.locator('.import-dialog')).toHaveCount(0);
  await page.locator('.centre-view-switch [data-view="charts"]:visible, .centre-view-switch [data-view="chart"]:visible').first().click();
}
async function choose(page, kind) {
  await page.locator('.chart-type-picker-button:visible, #centre-nav-picker button:visible').first().click();
  await page.locator(`[data-section="${kind}"]:visible`).first().click();
}

test('each of the added chart types draws with the columns it starts with, without errors', async ({ page }) => {
  const problems = [];
  page.on('pageerror', (error) => problems.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') problems.push(message.text()); });
  await openCharts(page);
  const host = page.locator('.chart-plot');
  for (const [kind, title] of [['ridgeline', 'Ridgeline'], ['dumbbell', 'Dumbbell'], ['pyramid', 'pyramid'], ['pareto', 'Pareto'], ['waterfall', 'Waterfall'],
    ['bubble', 'Bubble'], ['pie', 'Pie'], ['treemap', 'Treemap'], ['funnel', 'Funnel'], ['mosaic', 'Mosaic'], ['heatmap', 'Heat map'], ['contour', 'Contour'], ['parallel', 'Parallel'], ['alluvial', 'Alluvial'], ['chord', 'Chord'], ['venn', 'Venn'], ['swimmer', 'Swimmer']]) {
    await choose(page, kind);
    await expect(host.locator('svg[role="img"]'), kind).toHaveAttribute('aria-label', new RegExp(title));
    expect(await host.locator('svg[role="img"]').locator('rect, circle, path').count(), kind).toBeGreaterThan(2);
  }
  expect(problems).toEqual([]);
});

test('waterfall: the before and after columns are found, settings change the classes, the table has the changes', async ({ page }) => {
  await openCharts(page);
  await choose(page, 'waterfall');
  await expect(page.locator('#chart-x')).toContainText('before');
  await expect(page.locator('#chart-y')).toContainText('after');
  const chart = page.locator('.plot-chart').filter({ has: page.locator('.chart-plot') });
  await chart.locator('.plot-chart-menu-button').click();
  await page.locator('.plot-chart-menu [data-action="table"]').click();
  const complete = chart.locator('.plot-chart-table tbody tr', { hasText: 'Complete response' });
  await expect(complete).toHaveCount(4);
  await page.locator('#chart-option-waterfallComplete').fill('-2');
  await page.locator('#chart-option-waterfallComplete').press('Tab');
  await expect(complete).toHaveCount(0);
});

test('a list of columns: adding and removing one redraws the chart; flows that lead back are explained', async ({ page }) => {
  await openCharts(page);
  await choose(page, 'treemap');
  const picker = page.locator('#chart-columns');
  const shapes = page.locator('.chart-plot svg[role="img"] rect');
  await expect(picker.locator('.column-list-chosen .column-row')).toHaveCount(2);
  await expect(shapes.first()).toBeVisible();
  const before = await shapes.count();
  await picker.locator('.column-list-remove').last().click();
  await expect.poll(() => shapes.count()).toBeLessThan(before);
  await page.locator('input[data-kind="data"]').setInputFiles({ name: 'flows.csv', mimeType: 'text/csv', buffer: Buffer.from('from,to,n\nA,B,3\nB,C,2\nC,A,1\nA,C,4') });
  await page.locator('.import-dialog button').last().click();
  await expect(page.locator('.import-dialog')).toHaveCount(0);
  await page.locator('.centre-view-switch [data-view="charts"]:visible, .centre-view-switch [data-view="chart"]:visible').first().click();
  await choose(page, 'chord');
  await expect(page.locator('#chart-y')).toContainText('n');
  await expect(page.locator('.chart-plot svg[role="img"] path').first()).toBeVisible();
  await choose(page, 'sankey');
  await expect(page.locator('.chart-builder')).toContainText('Use the chord diagram');
});

test('CONSORT diagram: typed numbers are drawn, those that do not add up are said, and they are kept', async ({ page }) => {
  await openCharts(page);
  await choose(page, 'consort');
  const figure = page.locator('.chart-plot svg[role="img"]');
  await expect(figure).toContainText('Randomized');
  await expect(figure).toContainText('(n = 170)');
  await page.locator('#consort-assessed').fill('210');
  await page.locator('#consort-assessed').press('Tab');
  await expect(figure).toContainText('(n = 180)');
  await expect(page.locator('.chart-builder')).toContainText('The groups add up to 170, but 180 were randomized.');
  await page.locator('#consort-0-label').fill('Aspirin');
  await page.locator('#consort-0-label').press('Tab');
  await expect(figure).toContainText('Aspirin');
  await page.locator('#consort-design').selectOption('crossover');
  await expect(figure).toContainText('Washout');
  await page.reload();
  await page.locator('.centre-view-switch [data-view="charts"]:visible, .centre-view-switch [data-view="chart"]:visible').first().click();
  await choose(page, 'consort');
  await expect(page.locator('#consort-assessed')).toHaveValue('210');
});

test('lines over dates: the date column is found, two columns are two lines, a trend is added', async ({ page }) => {
  await page.goto('/');
  const days = Array.from({ length: 30 }, (_, i) => `${i % 7},2024-${String(1 + Math.floor(i / 15)).padStart(2, '0')}-${String(1 + (i % 15)).padStart(2, '0')},${(120 + ((i * 7) % 30) / 2).toFixed(1)},${(110 + ((i * 11) % 30) / 2).toFixed(1)}`);
  await page.locator('input[data-kind="data"]').setInputFiles({ name: 'days.csv', mimeType: 'text/csv', buffer: Buffer.from(['week,visit,morning,evening', ...days].join('\n')) });
  await page.locator('.import-dialog button').last().click();
  await expect(page.locator('.import-dialog')).toHaveCount(0);
  await page.locator('.centre-view-switch [data-view="charts"]:visible, .centre-view-switch [data-view="chart"]:visible').first().click();
  await choose(page, 'timeline');
  await expect(page.locator('#chart-x')).toContainText('visit');
  const lines = page.locator('.chart-plot svg[role="img"] g[aria-label="line"] path');
  await expect(lines).toHaveCount(1);
  await page.locator('#chart-option-timeTrend').selectOption('moving');
  await expect(lines).toHaveCount(2);
  await expect(page.locator('.chart-plot svg[role="img"]')).toContainText('2024');
});

test('three dimensions: dragging and the arrow keys turn the cube, and the settings follow', async ({ page }) => {
  await openCharts(page);
  await choose(page, 'histogram3d');
  await expect(page.locator('.chart-plot svg[role="img"] path').nth(20)).toBeAttached();
  await choose(page, 'scatter3d');
  const host = page.locator('.chart-plot');
  const point = host.locator('circle').first();
  await expect(point).toBeAttached();
  const before = await host.locator('svg[role="img"]').innerHTML();
  await host.scrollIntoViewIfNeeded();
  const box = await host.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 60, box.y + box.height / 2 + 20, { steps: 6 });
  await page.mouse.up();
  await expect(page.locator('#chart-option-viewTurn')).toHaveValue('60');
  await expect(page.locator('#chart-option-viewTilt')).toHaveValue('30');
  await expect.poll(() => host.locator('svg[role="img"]').innerHTML()).not.toBe(before);
  await host.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(page.locator('#chart-option-viewTurn')).toHaveValue('55');
});

test('the type picker: pictures, the search reads the descriptions, and missing columns are named', async ({ page }) => {
  await page.goto('/');
  await page.locator('input[data-kind="data"]').setInputFiles({ name: 'few.csv', mimeType: 'text/csv', buffer: Buffer.from(`w,g\n${Array.from({ length: 24 }, (_, i) => `${50 + i * 1.5},${'ab'[i % 2]}`).join('\n')}`) });
  await page.locator('.import-dialog button').last().click();
  await page.locator('.centre-view-switch [data-view="charts"]:visible, .centre-view-switch [data-view="chart"]:visible').first().click();
  await page.locator('.chart-type-picker-button:visible').click();
  const panel = page.locator('.chart-type-picker-panel');
  await expect(panel.locator('[data-section]')).toHaveCount(await panel.locator('.chart-card-picture > :first-child').count());
  await expect(panel.locator('[data-section="scatter"]')).toContainText('Needed: 2 numeric');
  await expect(panel.locator('[data-section="histogram"]')).not.toHaveAttribute('data-missing');
  await panel.locator('[data-area-button="part"]').click();
  await expect(panel.locator('[data-section]')).toHaveCount(6);
  // The name of a group finds its types, and the lines are read.
  await panel.getByRole('searchbox').fill('flows');
  await expect(panel.locator('[data-section="sankey"]')).toHaveCount(1);
  await panel.getByRole('searchbox').fill('back to back');
  await expect(panel.locator('[data-section]')).toHaveCount(1);
  await panel.getByRole('searchbox').press('Enter');
  await expect(panel).toHaveCount(0);
  await expect(page.locator('.chart-type-picker-button')).toContainText('pyramid');
});

test('the confidence level of a chart is any number; what is not a level stays in the field and is said', async ({ page }) => {
  await openCharts(page);
  await choose(page, 'summary');
  const svg = page.locator('.chart-plot svg[role="img"]');
  const level = page.locator('#chart-option-ciLevel');
  await page.locator('#chart-option-summaryInterval').selectOption('ci');
  await expect(svg).toContainText('95%');
  await level.fill('0.999');
  await level.press('Tab');
  await expect(svg).toContainText('99.9%');
  await level.fill('95');
  await level.press('Tab');
  await expect(level).toHaveValue('95');
  await expect(level).toHaveAttribute('aria-invalid', 'true');
  await expect(svg).toContainText('99.9%');
  await page.locator('.level-input').getByRole('button', { name: '90%' }).click();
  await expect(level).toHaveValue('0.9');
  await expect(level).not.toHaveAttribute('aria-invalid');
  await expect(svg).toContainText('90%');
  // What was refused goes with the settings that are put back, also when the level itself was the usual one.
  await level.fill('0.95');
  await level.press('Tab');
  await level.fill('95');
  await level.press('Tab');
  await expect(level).toHaveAttribute('aria-invalid', 'true');
  await page.locator('.chart-options-reset').click();
  await page.locator('#chart-option-summaryInterval').selectOption('ci');
  await expect(level).toHaveValue('0.95');
  await expect(level).not.toHaveAttribute('aria-invalid');
});
