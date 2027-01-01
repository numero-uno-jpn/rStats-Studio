import { expect, test } from '@playwright/test';

async function openAnalysisPicker(page) {
  // The analysis picker shows in the "Analysis" view: switch to it first.
  if (!(await page.locator('.analysis-picker-button:visible').count())) await page.locator('.centre-view-switch [data-view="analysis"]:visible').first().click();
  const button = page.locator('.analysis-picker-button:visible').first();
  if ((await button.getAttribute('aria-expanded')) !== 'true') await button.click();
  return page.locator('.analysis-picker-panel:visible').first();
}

async function selectAnalysis(page, section) {
  const picker = await openAnalysisPicker(page);
  await picker.locator(`[data-section="${section}"]`).click();
}

const panel = (page) => page.locator('.info-tip-panel.is-open');

test('paired or separate: beside the heading of both analyses, and the interval in the table of the result', async ({ page }) => {
  await page.goto('/');
  for (const id of ['repeated', 'groups']) {
    await selectAnalysis(page, id);
    await page.locator('.card-title .figure-tip button').click();
    await expect(panel(page)).toContainText('Paired: the same people, measured twice');
    await expect(panel(page).locator('svg')).toHaveCount(2);
    await page.keyboard.press('Escape');
    await expect(panel(page)).toHaveCount(0);
  }
  await page.locator('.run-button').click();
  const headed = (text) => page.locator('.paper-table thead th').filter({ has: page.locator('.figure-tip'), hasText: text }).first();
  await headed('95% CI').locator('.figure-tip button').click();
  await expect(panel(page)).toContainText('0 for a difference, 1 for a ratio');
  await page.keyboard.press('Escape');
  await headed(/^\s*p\b/).locator('.figure-tip button').click();
  await expect(panel(page).locator('.tip-figure[data-figure="pvalue"] svg')).toHaveCount(1);
});

test('the basic terms of a result table are explained, and the settings put this off and on', async ({ page }) => {
  await page.goto('/');
  await selectAnalysis(page, 'regression');
  await page.locator('.run-button').click();
  const table = page.locator('[data-table="coefficients"]');
  const tips = table.locator('thead .figure-tip');
  await expect(tips).toHaveCount(5); // the estimate, its standard error and interval, t and p
  await tips.first().locator('button').click();
  await expect(panel(page)).toContainText('with the other terms of the model the same');
  await expect(panel(page).locator('svg.tip-figure, .tip-figure')).toHaveCount(0);
  await page.keyboard.press('Escape');
  const choose = async () => {
    await page.getByRole('button', { name: 'Settings', exact: true }).first().click();
    await page.getByRole('dialog', { name: 'Settings' }).getByLabel('Show an (i) at the headings of result tables').click();
    await page.keyboard.press('Escape');
  };
  await choose();
  await expect(table).toBeVisible();
  await expect(page.locator('.paper-table .figure-tip')).toHaveCount(0);
  await page.reload();
  await expect(table).toBeVisible();
  await expect(page.locator('.paper-table .figure-tip')).toHaveCount(0);
  await choose();
  await expect(tips).toHaveCount(5);
});

test('the figure of a setting stands in its explanation', async ({ page }) => {
  await page.goto('/');
  await selectAnalysis(page, 'correlation');
  const left = new Map([['correlation', 3], ['sides', 3], ['level', 1]]);
  for (const button of await page.locator('.info-tip-button:visible').all()) {
    await button.click();
    await expect(panel(page)).toHaveCount(1);
    const figure = panel(page).locator('.tip-figure');
    const name = await figure.count() ? await figure.getAttribute('data-figure') : null;
    if (left.has(name)) await expect(figure.locator('svg')).toHaveCount(left.get(name));
    left.delete(name);
    await page.keyboard.press('Escape');
    if (!left.size) break;
  }
  expect([...left.keys()]).toEqual([]);
});

test('how to read a box plot: only with a box plot', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-view="chart"]').click();
  await expect(page.locator('#chart-builder-title')).toBeVisible();
  await expect(page.locator('.chart-builder-heading .figure-tip')).toHaveCount(0);
  await page.locator('#centre-nav-picker button').first().click();
  await page.getByRole('dialog').getByText('Box plot', { exact: true }).first().click();
  await page.locator('.chart-builder-heading .figure-tip button').click();
  await expect(panel(page)).toContainText('Median: the middle value');
  await expect(panel(page).locator('li')).toHaveCount(6);
});
