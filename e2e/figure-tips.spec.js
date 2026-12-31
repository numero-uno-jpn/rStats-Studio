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
  const tip = page.locator('.paper-table thead .figure-tip button').first();
  await tip.click();
  await expect(panel(page)).toContainText('0 for a difference, 1 for a ratio');
  await page.keyboard.press('Escape');
  await expect(page.locator('.paper-table thead th').filter({ has: page.locator('.figure-tip') }).first()).toContainText('95% CI');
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
