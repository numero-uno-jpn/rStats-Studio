import { expect, test } from '@playwright/test';
import { chooseColumns } from './helpers/choose-columns.js';
import { pickColumn } from './helpers/pick-column.js';

// The three analyses of groups (docs/UI_SPECIFICATION.ja.md §86): the settings lead to one test, which is named before it runs.
const steps = ['low', 'mid', 'high'];
const rows = Array.from({ length: 30 }, (_, i) => [
  10 + (i % 3) * 3 + ((i * 7) % 5), 12 + ((i * 5) % 7), 15 + ((i * 3) % 7), steps[(i * 7 + (i % 4 ? 1 : 0)) % 3], ['control', 'drug A', 'drug B'][i % 3], i % 2 ? 'f' : 'm']);
const CSV = 'before,week1,week2,pain,arm,sex\n' + rows.map((row) => row.join(',')).join('\n') + '\n';

async function open(page, section, { words = '', locale = 'en' } = {}) {
  await page.addInitScript((value) => localStorage.setItem('rStatsStudioLocale', value), locale);
  await page.goto('/');
  await page.locator('input[data-kind="data"]').first().setInputFiles({ name: 'f.csv', mimeType: 'text/csv', buffer: Buffer.from(CSV) });
  await page.locator('.import-dialog').locator('button').last().click();
  await expect(page.locator('.import-dialog')).toHaveCount(0);
  await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  const panel = page.locator('.analysis-picker-panel:visible').first();
  if (words) await panel.getByRole('searchbox').fill(words);
  await panel.locator(`[data-section="${section}"]`).first().click();
}
const goal = (page, value) => page.locator(`#groups-goal input[value="${value}"]`);
const willRun = (page) => page.locator('#test-that-runs');
async function run(page) {
  await page.locator('.run-button').click();
  await expect(page.locator('[data-table="summary"]')).toBeVisible({ timeout: 15000 });
  await expect(page.locator('[data-figure-loading="true"]')).toHaveCount(0);
}
const shot = (page, name) => (process.env.SHOT_DIR ? page.screenshot({ path: `${process.env.SHOT_DIR}/${name}.png`, fullPage: true }) : null);

test('separate groups: the columns, means or ranks, the order and the control decide on the test', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await open(page, 'groups', { words: 'anova' });
  await pickColumn(page, 'outcome-variable', 'before');
  await pickColumn(page, 'group-variable', 'sex');
  await expect(willRun(page)).toContainText('Welch’s t-test');
  await expect(page.locator('#groups-goal')).toHaveCount(0);
  await page.locator('#compare-by').selectOption('rank');
  await expect(willRun(page)).toContainText('Brunner–Munzel');
  await pickColumn(page, 'group-variable', 'arm');
  await expect(willRun(page)).toContainText('Kruskal–Wallis');
  await expect(goal(page, 'pairs')).toBeChecked();
  await expect(willRun(page)).toContainText('all pairs are compared (3): Dunn’s test (Holm)');
  await goal(page, 'control').check();
  await expect(willRun(page)).toHaveCount(0);
  // Nothing is compared in place of a reference that is not chosen.
  await page.locator('.run-button').click();
  await expect(page.locator('main')).toContainText('Choose the reference to compare the others with.');
  await expect(page.locator('[data-table="pairs"], [data-table="control"]')).toHaveCount(0);
  await page.locator('#control-group').selectOption('control');
  await expect(willRun(page)).toContainText('(2)');
  await run(page);
  await expect(page.locator('[data-table="control"]')).toContainText('Pairs compared: 2');
  await expect(page.locator('[data-table="control"] tbody tr')).toHaveCount(2);
  // With two groups the question goes; it is as it was when there are three again.
  await pickColumn(page, 'group-variable', 'sex');
  await expect(page.locator('#groups-goal')).toHaveCount(0);
  await pickColumn(page, 'group-variable', 'arm');
  await expect(goal(page, 'control')).toBeChecked();
  await goal(page, 'overall').check();
  await run(page);
  await expect(page.locator('[data-table="pairs"], [data-table="control"]')).toHaveCount(0);
  await goal(page, 'trend').check();
  await expect(willRun(page)).toContainText('Jonckheere');
  await expect(page.locator('#control-group')).toHaveCount(0);
  await run(page);
  await expect(page.locator('[data-table="trend"]')).toContainText('control < drug A < drug B');
  await page.locator('#compare-by').selectOption('mean');
  await run(page);
  await expect(page.locator('[data-table="trend"] thead')).toContainText('95% CI');
  await shot(page, 'groups-trend');
  expect(errors).toEqual([]);
});

test('ordered groups: words start by their letters, are put in order on the spot, and the trend follows', async ({ page }) => {
  await open(page, 'groups');
  await pickColumn(page, 'outcome-variable', 'before');
  await pickColumn(page, 'group-variable', 'pain');
  await expect(page.locator('#groups-order')).toHaveCount(0);
  await goal(page, 'trend').check();
  const items = page.locator('#groups-order [data-sortable-index]');
  await expect(items).toHaveText([/^\s*1\s*high\s*$/, /^\s*2\s*low\s*$/, /^\s*3\s*mid\s*$/]);
  await run(page);
  await expect(page.locator('[data-table="trend"]')).toContainText('high < low < mid');
  const before = await page.locator('[data-table="trend"] tbody').innerText();
  await items.first().locator('button').first().press('Alt+End');
  await expect(items).toHaveText([/low/, /mid/, /high/]);
  await expect(page.locator('.app-toast').filter({ hasText: 'saved in the settings of the column' })).toHaveCount(1);
  expect(await page.evaluate(() => window.__rStatsStudioTest.project().dataset.variables.find(({ name }) => name === 'pain').levels)).toEqual(['low', 'mid', 'high']);
  await run(page);
  await expect(page.locator('[data-table="trend"]')).toContainText('low < mid < high');
  expect(await page.locator('[data-table="trend"] tbody').innerText()).not.toBe(before);
  await goal(page, 'pairs').check();
  await expect(page.locator('#groups-order')).toHaveCount(0);
});

test('paired groups: two or more measurements of one person', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await open(page, 'repeated', { words: 'friedman' });
  await expect(willRun(page)).toHaveCount(0);
  const boxes = page.locator('#repeated-variables .column-list-options');
  const ids = [];
  for (const name of ['before', 'week1', 'week2']) ids.push(await boxes.getByRole('checkbox', { name, exact: true }).getAttribute('value'));
  await chooseColumns(page, 'repeated-variables', ids.slice(0, 2));
  await expect(willRun(page)).toContainText('Paired t-test');
  await run(page);
  await chooseColumns(page, 'repeated-variables', ids);
  await expect(willRun(page)).toContainText(/repeated/i);
  await run(page);
  await expect(page.locator('[data-table="pairs"] tbody tr')).toHaveCount(3);
  await shot(page, 'repeated-anova');
  await page.locator('#compare-by').selectOption('rank');
  await expect(willRun(page)).toContainText('Friedman');
  await run(page);
  await expect(page.locator('[data-table="test"]')).toContainText('χ²');
  await shot(page, 'repeated-friedman');
  await goal(page, 'control').check();
  await page.locator('#control-group').selectOption(ids[1]);
  await run(page);
  await expect(page.locator('[data-table="pairs"]')).toContainText('comparisons with week1');
  await expect(page.locator('[data-table="pairs"] tbody tr')).toHaveCount(2);
  await goal(page, 'trend').check();
  await expect(willRun(page)).toContainText('Page');
  await run(page);
  await expect(page.locator('[data-table="trend"]')).toContainText('before < week1 < week2');
  expect(errors).toEqual([]);
});

test('one group against a value, by means and by ranks', async ({ page }) => {
  await open(page, 'one-sample');
  await pickColumn(page, 'outcome-variable', 'before');
  await page.locator('#ttest-mu').fill('14');
  await expect(willRun(page)).toContainText('One-sample t-test');
  await run(page);
  await page.locator('#compare-by').selectOption('rank');
  await expect(willRun(page)).toContainText(/signed-rank/i);
  await run(page);
  await expect(page.locator('[data-table="signed"]')).toBeVisible();
});

test('Japanese, on a phone: the words that people type find the forms, and the forms and results fit', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, 'groups', { words: 'ノンパラ', locale: 'ja' });
  await pickColumn(page, 'outcome-variable', 'before');
  await pickColumn(page, 'group-variable', 'arm');
  await page.locator('#compare-by').selectOption('rank');
  await run(page);
  await shot(page, 'phone-groups');
  for (const selector of ['.results-card', '.options-card']) expect(await page.locator(selector).first().evaluate((card) => card.scrollWidth - card.clientWidth), selector).toBeLessThanOrEqual(1);
});

test('a project with cards of the former three analyses: they open in the new forms and stay up to date', async ({ page }) => {
  await open(page, 'groups');
  await pickColumn(page, 'outcome-variable', 'before');
  await pickColumn(page, 'group-variable', 'sex');
  await run(page);
  // The file as it was written before: the former name and settings.
  const old = await page.evaluate(() => {
    const project = JSON.parse(JSON.stringify(window.__rStatsStudioTest.project()));
    for (const card of project.notebook) {
      card.section = 'ttests';
      card.options.ttestMode = 'independent';
      for (const name of ['compareBy', 'groupsGoal', 'controlGroup', 'repeatedControl', 'controlTest', 'repeatedVariables', 'repeatedMeanPostHoc', 'repeatedRankPostHoc', 'repeatedAdjust']) delete card.options[name];
      delete card.result.test;
    }
    return JSON.stringify(project);
  });
  expect(JSON.parse(old).notebook).toHaveLength(1);
  await page.locator('input.work-menu-file').setInputFiles({ name: 'old.json', mimeType: 'application/json', buffer: Buffer.from(old) });
  await expect(page.locator('.app-toast').last()).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.__rStatsStudioTest.project().notebook[0]?.section)).toBe('groups');
  await page.locator('#research-notebook .notebook-block-open').first().click();
  await expect(page.locator('#compare-by')).toHaveValue('mean');
  await expect(page.locator('[data-table="test"]')).toContainText('Welch’s t-test');
  await expect(page.locator('#research-notebook .notebook-latest')).toHaveCount(1);
});
